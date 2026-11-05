/** Tiny JSON-file storage in ./data (quizzes, offline contests, results). Server-only. */
import { promises as fs } from "node:fs";
import path from "node:path";
import { normalizeQuiz } from "./engine";
import type { ContestPack } from "./pack";
import type { Quiz, QuizSummary } from "./types";

let dataDir = path.resolve(process.env.DATA_DIR ?? path.join(process.cwd(), "data"));

function dirsFor(root: string) {
  return {
    quizzes: path.join(root, "quizzes"),
    contests: path.join(root, "contests"),
    results: path.join(root, "results"),
  };
}
let dirs = dirsFor(dataDir);

/** Point storage somewhere else (the desktop app uses the OS's per-user app-data folder). */
export function setDataDir(dir: string) {
  dataDir = path.resolve(dir);
  dirs = dirsFor(dataDir);
}

export function getDataDir() {
  return dataDir;
}

/** First run in a fresh data folder: copy the bundled sample quizzes in. */
export async function seedSamples(samplesDir: string) {
  await ensureDirs();
  if ((await fs.readdir(dirs.quizzes)).some((n) => n.endsWith(".json"))) return;
  if (path.resolve(samplesDir) === path.resolve(dirs.quizzes)) return;
  let names: string[] = [];
  try {
    names = (await fs.readdir(samplesDir)).filter((n) => n.startsWith("sample-") && n.endsWith(".json"));
  } catch {
    return;
  }
  await Promise.all(names.map((n) => fs.copyFile(path.join(samplesDir, n), path.join(dirs.quizzes, n))));
}

const SAFE_ID = /^[a-z0-9-]{3,40}$/;

function file(dir: string, id: string) {
  if (!SAFE_ID.test(id)) throw new Error("Invalid id");
  return path.join(dir, `${id}.json`);
}

async function ensureDirs() {
  await Promise.all(Object.values(dirs).map((d) => fs.mkdir(d, { recursive: true })));
}

async function readJson<T>(p: string): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(p, "utf8")) as T;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}

async function writeJson(p: string, data: unknown) {
  await ensureDirs();
  const tmp = `${p}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2));
  await fs.rename(tmp, p);
}

async function listJson<T>(dir: string): Promise<T[]> {
  await ensureDirs();
  const names = (await fs.readdir(dir)).filter((n) => n.endsWith(".json"));
  const items = await Promise.all(names.map((n) => readJson<T>(path.join(dir, n)).catch(() => null)));
  return items.filter((x): x is Awaited<T> => x !== null) as T[];
}

/* ---------------- quizzes ---------------- */

export async function listQuizzes(): Promise<QuizSummary[]> {
  const quizzes = await listJson<Quiz>(dirs.quizzes);
  return quizzes
    .map((q) => ({
      id: q.id,
      title: q.title,
      description: q.description,
      questionCount: q.questions?.length ?? 0,
      updatedAt: q.updatedAt ?? 0,
    }))
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getQuiz(id: string): Promise<Quiz | null> {
  const raw = await readJson<Quiz>(file(dirs.quizzes, id));
  return raw ? normalizeQuiz(raw) : null;
}

export async function saveQuiz(input: unknown): Promise<Quiz> {
  const quiz = normalizeQuiz(input);
  quiz.updatedAt = Date.now();
  await writeJson(file(dirs.quizzes, quiz.id), quiz);
  return quiz;
}

export async function deleteQuiz(id: string) {
  await fs.rm(file(dirs.quizzes, id), { force: true });
}

/* ---------------- offline contests ---------------- */

export interface StoredTeamResult {
  team: string;
  score: number;
  correct: number | null;
  verified: "full" | "code" | "manual";
  at: number;
}

export interface Contest {
  packId: string;
  quizId: string;
  title: string;
  startCode: string;
  createdAt: number;
  pack: ContestPack;
  results: StoredTeamResult[];
}

export async function saveContest(c: Contest) {
  await writeJson(file(dirs.contests, c.packId), c);
}

export async function getContest(packId: string): Promise<Contest | null> {
  return readJson<Contest>(file(dirs.contests, packId));
}

export async function listContests(): Promise<Contest[]> {
  return (await listJson<Contest>(dirs.contests)).sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteContest(packId: string) {
  await fs.rm(file(dirs.contests, packId), { force: true });
}

/* ---------------- LAN game results ---------------- */

export async function saveGameResult(result: { gameId: string; finishedAt: string }) {
  const stamp = result.finishedAt.replace(/[:.]/g, "-").toLowerCase();
  await writeJson(path.join(dirs.results, `${stamp}-${result.gameId}.json`), result);
}

export async function listGameResults() {
  return (await listJson<{ finishedAt: string }>(dirs.results)).sort((a, b) =>
    b.finishedAt.localeCompare(a.finishedAt),
  );
}
