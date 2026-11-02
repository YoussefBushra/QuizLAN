import { describe, expect, it } from "vitest";
import { buildSchedule, normalizeQuiz, positionAt, scoreAnswer, totalScore } from "../src/lib/engine";

const quiz = normalizeQuiz({
  title: "T",
  questions: [
    { text: "Q1", choices: ["a", "b"], correct: 1, seconds: 10, points: 1000 },
    { text: "Q2", choices: ["a", "b", "c"], correct: 0, seconds: 20, points: 2000 },
  ],
});

describe("scoring", () => {
  it("gives full points for an instant correct answer and half at the buzzer", () => {
    const q = quiz.questions[0];
    expect(scoreAnswer(q, 1, 0)).toBe(1000);
    expect(scoreAnswer(q, 1, 5000)).toBe(750);
    expect(scoreAnswer(q, 1, 10000)).toBe(500);
    expect(scoreAnswer(q, 1, 99999)).toBe(500);
  });
  it("gives zero for wrong or missing answers", () => {
    const q = quiz.questions[0];
    expect(scoreAnswer(q, 0, 0)).toBe(0);
    expect(scoreAnswer(q, null, 0)).toBe(0);
  });
  it("sums a whole quiz", () => {
    expect(totalScore(quiz, [{ choice: 1, elapsedMs: 0 }, { choice: 0, elapsedMs: 10000 }])).toBe(1000 + 1500);
    expect(totalScore(quiz, [null])).toBe(0);
  });
});

describe("timeline", () => {
  const slots = buildSchedule(quiz.questions, { readySeconds: 3, revealSeconds: 5 });
  it("walks through ready → answer → reveal for each question", () => {
    expect(positionAt(slots, 0)).toMatchObject({ index: 0, phase: "ready", remainingMs: 3000 });
    expect(positionAt(slots, 4000)).toMatchObject({ index: 0, phase: "answer", answerElapsedMs: 1000 });
    expect(positionAt(slots, 13500)).toMatchObject({ index: 0, phase: "reveal" });
    expect(positionAt(slots, 18000)).toMatchObject({ index: 1, phase: "ready" });
    expect(positionAt(slots, 18000 + 3000 + 20000 + 5000)).toMatchObject({ phase: "done", index: 2 });
  });
});

describe("normalizeQuiz", () => {
  it("rejects bad questions", () => {
    expect(() => normalizeQuiz({ title: "x", questions: [{ text: "q", choices: ["a"], correct: 0 }] })).toThrow();
    expect(() => normalizeQuiz({ title: "x", questions: [{ text: "q", choices: ["a", "b"], correct: 2 }] })).toThrow();
  });
});
