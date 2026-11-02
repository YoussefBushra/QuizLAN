/**
 * Game rules shared by every mode. The LAN server, the host results verifier and the
 * offline team app all import these functions, so a team scores exactly the same
 * whether it plays over Wi-Fi or completely offline.
 */
import type { AnswerRecord, Question, Quiz } from "./types";

export const DEFAULT_POINTS = 1000;
export const DEFAULT_SECONDS = 20;
/** Fraction of points kept even when answering at the last moment. */
export const MIN_SPEED_FACTOR = 0.5;

export function isCorrect(question: Question, choice: number | null): boolean {
  return choice !== null && choice === question.correct;
}

/** Points for one answer: full points if instant, down to 50% at the buzzer, 0 if wrong. */
export function scoreAnswer(question: Question, choice: number | null, elapsedMs: number): number {
  if (!isCorrect(question, choice)) return 0;
  const limitMs = question.seconds * 1000;
  const clamped = Math.min(Math.max(elapsedMs, 0), limitMs);
  const factor = 1 - (1 - MIN_SPEED_FACTOR) * (clamped / limitMs);
  return Math.round(question.points * factor);
}

/** Total score for a full set of answers (missing entries count as no answer). */
export function totalScore(quiz: Quiz, answers: (AnswerRecord | null | undefined)[]): number {
  return quiz.questions.reduce((sum, q, i) => {
    const a = answers[i];
    return sum + (a ? scoreAnswer(q, a.choice, a.elapsedMs) : 0);
  }, 0);
}

export function correctCount(quiz: Quiz, answers: (AnswerRecord | null | undefined)[]): number {
  return quiz.questions.filter((q, i) => isCorrect(q, answers[i]?.choice ?? null)).length;
}

/* ------------------------------------------------------------------ */
/* Offline timeline: every device runs the same fixed schedule.         */
/* ------------------------------------------------------------------ */

export interface TimingConfig {
  /** Seconds the question is shown before answers open ("get ready"). */
  readySeconds: number;
  /** Seconds the correct answer is shown after time runs out. */
  revealSeconds: number;
}

export const DEFAULT_TIMING: TimingConfig = { readySeconds: 4, revealSeconds: 6 };

export type TimelinePhase = "ready" | "answer" | "reveal" | "done";

export interface TimelinePosition {
  index: number;
  phase: TimelinePhase;
  /** ms left in the current phase */
  remainingMs: number;
  /** ms since answers opened for this question (only meaningful in the "answer" phase) */
  answerElapsedMs: number;
}

export interface TimelineSlot {
  readyAt: number;
  openAt: number;
  closeAt: number;
  endAt: number;
}

/** Offsets in ms from the synchronized start for each question. */
export function buildSchedule(questions: Pick<Question, "seconds">[], timing: TimingConfig): TimelineSlot[] {
  const slots: TimelineSlot[] = [];
  let t = 0;
  for (const q of questions) {
    const readyAt = t;
    const openAt = readyAt + timing.readySeconds * 1000;
    const closeAt = openAt + q.seconds * 1000;
    const endAt = closeAt + timing.revealSeconds * 1000;
    slots.push({ readyAt, openAt, closeAt, endAt });
    t = endAt;
  }
  return slots;
}

export function scheduleDuration(slots: TimelineSlot[]): number {
  return slots.length ? slots[slots.length - 1].endAt : 0;
}

/** Where on the timeline we are, `elapsedMs` after the synchronized start. */
export function positionAt(slots: TimelineSlot[], elapsedMs: number): TimelinePosition {
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    if (elapsedMs < s.endAt) {
      if (elapsedMs < s.openAt) {
        return { index: i, phase: "ready", remainingMs: s.openAt - elapsedMs, answerElapsedMs: 0 };
      }
      if (elapsedMs < s.closeAt) {
        return {
          index: i,
          phase: "answer",
          remainingMs: s.closeAt - elapsedMs,
          answerElapsedMs: elapsedMs - s.openAt,
        };
      }
      return { index: i, phase: "reveal", remainingMs: s.endAt - elapsedMs, answerElapsedMs: 0 };
    }
  }
  return { index: slots.length, phase: "done", remainingMs: 0, answerElapsedMs: 0 };
}

/* ------------------------------------------------------------------ */
/* Misc helpers                                                         */
/* ------------------------------------------------------------------ */

export function newId(len = 10): string {
  const alphabet = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = new Uint8Array(len);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

/** Validates and normalises a quiz coming from disk, the editor or an import. */
export function normalizeQuiz(input: unknown): Quiz {
  const q = (input ?? {}) as Partial<Quiz>;
  if (typeof q.title !== "string" || !q.title.trim()) throw new Error("Quiz needs a title");
  if (!Array.isArray(q.questions)) throw new Error("Quiz needs a questions list");
  const questions = q.questions.map((raw, i) => {
    const qq = (raw ?? {}) as Partial<Question>;
    const choices = Array.isArray(qq.choices) ? qq.choices.map((c) => String(c ?? "")).slice(0, 4) : [];
    if (typeof qq.text !== "string" || !qq.text.trim()) throw new Error(`Question ${i + 1} has no text`);
    if (choices.length < 2 || choices.some((c) => !c.trim())) {
      throw new Error(`Question ${i + 1} needs 2–4 non-empty answers`);
    }
    const correct = Number(qq.correct);
    if (!Number.isInteger(correct) || correct < 0 || correct >= choices.length) {
      throw new Error(`Question ${i + 1} has no valid correct answer`);
    }
    const seconds = Math.min(Math.max(Math.round(Number(qq.seconds) || DEFAULT_SECONDS), 5), 240);
    const points = Math.min(Math.max(Math.round(Number(qq.points) || DEFAULT_POINTS), 0), 10000);
    return {
      id: typeof qq.id === "string" && qq.id ? qq.id : newId(),
      text: qq.text.trim(),
      choices: choices.map((c) => c.trim()),
      correct,
      seconds,
      points,
      ...(typeof qq.image === "string" && qq.image.startsWith("data:image/") ? { image: qq.image } : {}),
    } satisfies Question;
  });
  return {
    id: typeof q.id === "string" && /^[a-z0-9-]{3,40}$/.test(q.id) ? q.id : newId(),
    title: q.title.trim(),
    description: typeof q.description === "string" ? q.description.trim() : undefined,
    questions,
    updatedAt: typeof q.updatedAt === "number" ? q.updatedAt : Date.now(),
  };
}
