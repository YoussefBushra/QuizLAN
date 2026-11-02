/**
 * Offline contest packs.
 *
 * A pack holds the whole quiz, encrypted with a key derived from a short *start code*.
 * Team leaders download the pack days before, but can only open it when the host
 * reveals the start code on the projector, so everyone starts at the same moment and
 * nobody can read the questions in advance.
 *
 * At the end, the team app produces a short verification code (an HMAC of team + score)
 * and a QR payload with every answer, so the host can confirm the announced score.
 *
 * Pure-JS crypto (@noble) is used on purpose: WebCrypto is unavailable on plain-http
 * LAN pages, and this has to work everywhere.
 */
import { gcm } from "@noble/ciphers/aes.js";
import { hmac } from "@noble/hashes/hmac.js";
import { pbkdf2Async } from "@noble/hashes/pbkdf2.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { randomBytes, utf8ToBytes } from "@noble/hashes/utils.js";
import { DEFAULT_TIMING, normalizeQuiz, totalScore, correctCount, newId, type TimingConfig } from "./engine";
import type { AnswerRecord, Quiz } from "./types";

export const PACK_FORMAT = "church-quiz-pack";
const KDF_ITERATIONS = 60_000;
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I

export interface ContestPack {
  format: typeof PACK_FORMAT;
  v: 1;
  packId: string;
  title: string;
  questionCount: number;
  timing: TimingConfig;
  createdAt: number;
  salt: string;
  iv: string;
  data: string;
}

/* ---------------- encoding helpers ---------------- */

function toB64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

function fromB64(b64: string): Uint8Array {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

export function normalizeCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function generateStartCode(length = 6): string {
  const bytes = randomBytes(length);
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}

async function deriveKey(code: string, salt: Uint8Array): Promise<Uint8Array> {
  return pbkdf2Async(sha256, utf8ToBytes(normalizeCode(code)), salt, { c: KDF_ITERATIONS, dkLen: 32 });
}

/* ---------------- packing ---------------- */

export async function createPack(
  quiz: Quiz,
  startCode: string,
  timing: TimingConfig = DEFAULT_TIMING,
): Promise<ContestPack> {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = await deriveKey(startCode, salt);
  const plaintext = utf8ToBytes(JSON.stringify(quiz));
  const data = gcm(key, iv).encrypt(plaintext);
  return {
    format: PACK_FORMAT,
    v: 1,
    packId: newId(8),
    title: quiz.title,
    questionCount: quiz.questions.length,
    timing,
    createdAt: Date.now(),
    salt: toB64(salt),
    iv: toB64(iv),
    data: toB64(data),
  };
}

export function isContestPack(x: unknown): x is ContestPack {
  const p = x as ContestPack;
  return !!p && p.format === PACK_FORMAT && p.v === 1 && typeof p.data === "string" && typeof p.packId === "string";
}

export class WrongCodeError extends Error {
  constructor() {
    super("Wrong start code");
  }
}

/** Decrypts a pack with the start code. Throws WrongCodeError if the code is wrong. */
export async function openPack(pack: ContestPack, startCode: string): Promise<Quiz> {
  const key = await deriveKey(startCode, fromB64(pack.salt));
  let plain: Uint8Array;
  try {
    plain = gcm(key, fromB64(pack.iv)).decrypt(fromB64(pack.data));
  } catch {
    throw new WrongCodeError();
  }
  return normalizeQuiz(JSON.parse(new TextDecoder().decode(plain)));
}

/* ---------------- results & verification ---------------- */

export interface TeamResult {
  packId: string;
  team: string;
  score: number;
  correct: number;
  answers: AnswerRecord[];
  code: string;
}

function verificationCode(packId: string, startCode: string, team: string, score: number): string {
  const key = sha256(utf8ToBytes(`verify|${packId}|${normalizeCode(startCode)}`));
  const mac = hmac(sha256, key, utf8ToBytes(`${packId}|${team.trim()}|${score}`));
  return Array.from(mac.subarray(0, 6), (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}

export function buildResult(
  pack: ContestPack,
  quiz: Quiz,
  startCode: string,
  team: string,
  answers: AnswerRecord[],
): TeamResult {
  const score = totalScore(quiz, answers);
  return {
    packId: pack.packId,
    team: team.trim(),
    score,
    correct: correctCount(quiz, answers),
    answers,
    code: verificationCode(pack.packId, startCode, team, score),
  };
}

/** Quick check used when a leader just reads out team + score + code. */
export function verifyCode(packId: string, startCode: string, team: string, score: number, code: string): boolean {
  return verificationCode(packId, startCode, team, score) === normalizeCode(code);
}

/**
 * Compact QR payload: `CQ1|packId|team|score|code|answers`, answers like `A12.3,-,C4.0`
 * (letter + seconds elapsed, `-` for no answer).
 */
export function encodeResult(r: TeamResult): string {
  const answers = r.answers
    .map((a) => (a.choice === null ? "-" : `${"ABCD"[a.choice]}${(a.elapsedMs / 1000).toFixed(1)}`))
    .join(",");
  return ["CQ1", r.packId, encodeURIComponent(r.team), r.score, r.code, answers].join("|");
}

export function decodeResult(payload: string): Omit<TeamResult, "correct"> | null {
  const parts = payload.trim().split("|");
  if (parts.length !== 6 || parts[0] !== "CQ1") return null;
  const [, packId, team, score, code, answers] = parts;
  const list: AnswerRecord[] = answers
    ? answers.split(",").map((s) => {
        if (s === "-" || !s) return { choice: null, elapsedMs: 0 };
        const choice = "ABCD".indexOf(s[0]);
        return { choice: choice < 0 ? null : choice, elapsedMs: Math.round(parseFloat(s.slice(1)) * 1000) || 0 };
      })
    : [];
  return { packId, team: decodeURIComponent(team), score: Number(score), code, answers: list };
}

export interface VerifiedResult {
  team: string;
  claimedScore: number;
  /** Score recomputed by the host from the answers (null when only the short code was given). */
  recomputedScore: number | null;
  correct: number | null;
  codeValid: boolean;
  ok: boolean;
}

/** Full verification from a QR payload: re-scores every answer with the shared engine. */
export function verifyResult(
  quiz: Quiz,
  packId: string,
  startCode: string,
  r: Omit<TeamResult, "correct">,
): VerifiedResult {
  const codeValid = r.packId === packId && verifyCode(packId, startCode, r.team, r.score, r.code);
  const recomputed = totalScore(quiz, r.answers);
  return {
    team: r.team,
    claimedScore: r.score,
    recomputedScore: recomputed,
    correct: correctCount(quiz, r.answers),
    codeValid,
    ok: codeValid && recomputed === r.score,
  };
}
