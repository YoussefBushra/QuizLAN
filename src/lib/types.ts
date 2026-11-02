/** Shared data types used by the LAN server, host screens and offline team app. */

export type ChoiceIndex = 0 | 1 | 2 | 3;

export interface Question {
  id: string;
  text: string;
  /** 2–4 answer options. */
  choices: string[];
  /** Index into `choices` of the correct answer. */
  correct: number;
  /** Time allowed to answer, in seconds. */
  seconds: number;
  /** Maximum points for a correct instant answer (default 1000). */
  points: number;
  /** Optional image as a data URL (kept inline so packs stay self-contained). */
  image?: string;
}

export interface Quiz {
  id: string;
  title: string;
  description?: string;
  questions: Question[];
  updatedAt: number;
}

export interface QuizSummary {
  id: string;
  title: string;
  description?: string;
  questionCount: number;
  updatedAt: number;
}

/** One recorded answer: chosen option (or null if no answer) and ms since the question opened. */
export interface AnswerRecord {
  choice: number | null;
  elapsedMs: number;
}
