import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { normalizeQuiz } from "../src/lib/engine";
import { Game } from "../src/lib/game";

const quiz = normalizeQuiz({
  title: "T",
  questions: [
    { text: "Q1", choices: ["a", "b"], correct: 1, seconds: 10 },
    { text: "Q2", choices: ["a", "b"], correct: 0, seconds: 10 },
  ],
});

describe("finishing early", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("ends mid-question, keeps answers already given, and goes to the podium", () => {
    const finished = vi.fn();
    const g = new Game(quiz, { readyMs: 1000, onFinish: finished });
    g.join({ playerId: "p-aaaaaa", name: "Mina" });
    g.join({ playerId: "p-bbbbbb", name: "Mariam" });
    g.next(); // ready q1
    vi.advanceTimersByTime(1000);
    g.answer("p-aaaaaa", 0, 1); // correct, instant
    g.finishNow(); // Mariam hasn't answered yet
    expect(g.phase).toBe("podium");
    expect(finished).toHaveBeenCalledOnce();
    expect(g.ranking().map((r) => [r.name, r.score])).toEqual([["Mina", 1000], ["Mariam", 0]]);
    vi.advanceTimersByTime(60_000); // the question timer must not fire after finishing
    expect(g.phase).toBe("podium");
    g.finishNow(); // idempotent
    expect(finished).toHaveBeenCalledOnce();
  });
});

describe("LAN game", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("plays a full game with speed scoring, reconnects and podium", () => {
    const g = new Game(quiz, { readyMs: 1000 });
    g.join({ playerId: "p-aaaaaa", name: "Mina" });
    g.join({ playerId: "p-bbbbbb", name: "Mariam", team: "Blue" });
    expect(() => g.join({ playerId: "p-cccccc", name: "mina" })).toThrow(/taken/);

    g.next(); // → ready
    expect(g.phase).toBe("ready");
    expect(() => g.answer("p-aaaaaa", 0, 1)).toThrow();
    vi.advanceTimersByTime(1000);
    expect(g.phase).toBe("question");

    g.answer("p-aaaaaa", 0, 1); // instant & correct
    vi.advanceTimersByTime(5000);
    g.answer("p-bbbbbb", 0, 1); // 5s & correct → closes early (everyone answered)
    expect(g.phase).toBe("reveal");
    expect(g.hostView().distribution).toEqual([0, 2]);
    expect(g.players.get("p-aaaaaa")!.score).toBe(1000);
    expect(g.players.get("p-bbbbbb")!.score).toBe(750);

    // reconnect keeps score
    g.disconnect("p-bbbbbb");
    g.join({ playerId: "p-bbbbbb", name: "Mariam" });
    expect(g.players.get("p-bbbbbb")!.score).toBe(750);

    g.next(); // leaderboard
    g.next(); // ready q2
    vi.advanceTimersByTime(1000 + 10000); // nobody answers, timer closes
    expect(g.phase).toBe("reveal");
    g.next();
    g.next(); // → podium
    expect(g.phase).toBe("podium");
    expect(g.ranking().map((r) => r.name)).toEqual(["Mina", "Mariam"]);
    expect(g.playerView("p-bbbbbb")!.me.rank).toBe(2);
    expect(g.teamRanking()).toEqual([{ team: "Blue", score: 750, prevScore: 750, members: 1, rank: 1 }]);
  });
});
