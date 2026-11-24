/**
 * LAN game state machine (runs on the host laptop's server).
 *
 * lobby → ready (question shown, answers locked) → question (answers open, timer)
 *       → reveal → leaderboard → ready (next) … → podium
 *
 * All timing uses the server clock, so a slow phone can't gain or lose time.
 */
import { DEFAULT_TIMING, isCorrect, newId, scoreAnswer } from "./engine";
import type { AnswerRecord, Quiz } from "./types";
import type {
  GamePhase,
  HostPlayer,
  HostView,
  JoinRequest,
  PlayerView,
  PublicQuestion,
  RankedEntry,
  TeamEntry,
} from "./protocol";

export interface Player {
  id: string;
  name: string;
  team?: string;
  score: number;
  connected: boolean;
  answers: (AnswerRecord | null)[];
  lastPoints: number;
  prevRank: number | null;
}

export interface GameOptions {
  readyMs?: number;
  now?: () => number;
  onChange?: () => void;
  onFinish?: (game: Game) => void;
}

export const MAX_NAME = 20;

export class Game {
  readonly id = newId(6);
  readonly quiz: Quiz;
  readonly players = new Map<string, Player>();
  phase: GamePhase = "lobby";
  qIndex = -1;
  readyEndsAt: number | null = null;
  endsAt: number | null = null;

  private readonly readyMs: number;
  private readonly now: () => number;
  private readonly onChange: () => void;
  private readonly onFinish?: (game: Game) => void;
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(quiz: Quiz, opts: GameOptions = {}) {
    if (!quiz.questions.length) throw new Error("Quiz has no questions");
    this.quiz = quiz;
    this.readyMs = opts.readyMs ?? DEFAULT_TIMING.readySeconds * 1000;
    this.now = opts.now ?? Date.now;
    this.onChange = opts.onChange ?? (() => {});
    this.onFinish = opts.onFinish;
  }

  get question() {
    return this.quiz.questions[this.qIndex] ?? null;
  }

  get teamMode() {
    return [...this.players.values()].some((p) => p.team);
  }

  /* ---------------- players ---------------- */

  join(req: JoinRequest): Player {
    const name = req.name.trim().slice(0, MAX_NAME);
    if (!name) throw new Error("Please enter a name");
    const team = req.team?.trim().slice(0, MAX_NAME) || undefined;
    const existing = this.players.get(req.playerId);
    if (existing) {
      // Reconnect: keep score, allow fixing name/team only while in the lobby.
      existing.connected = true;
      if (this.phase === "lobby") {
        existing.name = name;
        existing.team = team;
      }
      this.onChange();
      return existing;
    }
    const taken = [...this.players.values()].some((p) => p.name.toLowerCase() === name.toLowerCase());
    if (taken) throw new Error("That name is already taken");
    const player: Player = {
      id: req.playerId,
      name,
      team,
      score: 0,
      connected: true,
      answers: [],
      lastPoints: 0,
      prevRank: null,
    };
    this.players.set(player.id, player);
    this.onChange();
    return player;
  }

  disconnect(playerId: string) {
    const p = this.players.get(playerId);
    if (p) {
      p.connected = false;
      this.onChange();
    }
  }

  kick(playerId: string) {
    this.players.delete(playerId);
    this.onChange();
    this.maybeCloseEarly();
  }

  /* ---------------- flow ---------------- */

  /** Host pressed "next": advance to whatever comes after the current phase. */
  next() {
    switch (this.phase) {
      case "lobby":
      case "leaderboard":
        if (this.qIndex + 1 >= this.quiz.questions.length) this.finish();
        else this.startQuestion(this.qIndex + 1);
        break;
      case "ready":
        this.openAnswers();
        break;
      case "question":
        this.closeQuestion();
        break;
      case "reveal":
        this.phase = "leaderboard";
        this.onChange();
        break;
      case "podium":
        break;
    }
  }

  private startQuestion(index: number) {
    // No previous rank before the first question (everyone is tied at 0).
    const ranks = index > 0 ? this.rankMap() : new Map<string, number>();
    for (const p of this.players.values()) {
      p.prevRank = ranks.get(p.id) ?? null;
      p.lastPoints = 0;
    }
    this.qIndex = index;
    this.phase = "ready";
    this.readyEndsAt = this.now() + this.readyMs;
    this.endsAt = this.readyEndsAt + this.question!.seconds * 1000;
    this.schedule(this.readyMs, () => this.openAnswers());
    this.onChange();
  }

  private openAnswers() {
    if (this.phase !== "ready") return;
    const now = this.now();
    this.phase = "question";
    this.readyEndsAt = now;
    this.endsAt = now + this.question!.seconds * 1000;
    this.schedule(this.endsAt - now, () => this.closeQuestion());
    this.onChange();
  }

  answer(playerId: string, qIndex: number, choice: number): { points: number } {
    const p = this.players.get(playerId);
    if (!p) throw new Error("Unknown player");
    if (this.phase !== "question" || qIndex !== this.qIndex) throw new Error("Answers are closed");
    if (p.answers[qIndex]) throw new Error("Already answered");
    const q = this.question!;
    if (!Number.isInteger(choice) || choice < 0 || choice >= q.choices.length) throw new Error("Invalid answer");
    const elapsedMs = Math.max(0, this.now() - (this.readyEndsAt ?? this.now()));
    p.answers[qIndex] = { choice, elapsedMs };
    const points = scoreAnswer(q, choice, elapsedMs);
    p.lastPoints = points;
    p.score += points;
    this.onChange();
    this.maybeCloseEarly();
    return { points };
  }

  private maybeCloseEarly() {
    if (this.phase !== "question") return;
    const active = [...this.players.values()].filter((p) => p.connected);
    if (active.length > 0 && active.every((p) => p.answers[this.qIndex])) this.closeQuestion();
  }

  private closeQuestion() {
    if (this.phase !== "question" && this.phase !== "ready") return;
    this.clearTimer();
    for (const p of this.players.values()) {
      if (!p.answers[this.qIndex]) p.answers[this.qIndex] = null;
    }
    this.phase = "reveal";
    this.endsAt = this.now();
    this.onChange();
  }

  /**
   * Host ends the contest early (at any question) and jumps straight to the final podium.
   * A question that is still open is closed first, so answers already given still count.
   */
  finishNow() {
    if (this.phase === "podium") return;
    if (this.phase === "question" || this.phase === "ready") this.closeQuestion();
    this.finish();
  }

  private finish() {
    this.clearTimer();
    this.phase = "podium";
    this.onChange();
    this.onFinish?.(this);
  }

  dispose() {
    this.clearTimer();
  }

  private schedule(ms: number, fn: () => void) {
    this.clearTimer();
    this.timer = setTimeout(fn, ms);
  }

  private clearTimer() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  /* ---------------- views ---------------- */

  ranking(): RankedEntry[] {
    const sorted = [...this.players.values()].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    let rank = 0;
    let lastScore = Number.NaN;
    return sorted.map((p, i) => {
      if (p.score !== lastScore) rank = i + 1;
      lastScore = p.score;
      return { id: p.id, name: p.name, team: p.team, score: p.score, rank, lastPoints: p.lastPoints, prevRank: p.prevRank };
    });
  }

  private rankMap() {
    return new Map(this.ranking().map((r) => [r.id, r.rank]));
  }

  /** Team score = average of members (fair when team sizes differ). */
  teamRanking(): TeamEntry[] {
    const groups = new Map<string, Player[]>();
    for (const p of this.players.values()) {
      if (!p.team) continue;
      const key = p.team;
      groups.set(key, [...(groups.get(key) ?? []), p]);
    }
    const teams = [...groups.entries()]
      .map(([team, members]) => ({
        team,
        members: members.length,
        score: Math.round(members.reduce((s, m) => s + m.score, 0) / members.length),
        prevScore: Math.round(members.reduce((s, m) => s + m.score - m.lastPoints, 0) / members.length),
        rank: 0,
      }))
      .sort((a, b) => b.score - a.score || a.team.localeCompare(b.team));
    teams.forEach((t, i) => (t.rank = i > 0 && teams[i - 1].score === t.score ? teams[i - 1].rank : i + 1));
    return teams;
  }

  private publicQuestion(): PublicQuestion | null {
    const q = this.question;
    if (!q) return null;
    return { text: q.text, choices: q.choices, seconds: q.seconds, points: q.points, image: q.image };
  }

  private revealed() {
    return this.phase === "reveal" || this.phase === "leaderboard";
  }

  distribution(): number[] {
    const q = this.question;
    if (!q) return [];
    const counts = q.choices.map(() => 0);
    for (const p of this.players.values()) {
      const c = p.answers[this.qIndex]?.choice;
      if (c !== null && c !== undefined) counts[c]++;
    }
    return counts;
  }

  hostView(): HostView {
    const players: HostPlayer[] = [...this.players.values()].map((p) => ({
      id: p.id,
      name: p.name,
      team: p.team,
      score: p.score,
      connected: p.connected,
      answered: !!p.answers[this.qIndex],
    }));
    return {
      phase: this.phase,
      gameId: this.id,
      quizTitle: this.quiz.title,
      qIndex: this.qIndex,
      total: this.quiz.questions.length,
      question: this.phase === "lobby" || this.phase === "podium" ? null : this.publicQuestion(),
      correct: this.revealed() ? this.question!.correct : null,
      distribution: this.revealed() ? this.distribution() : null,
      readyEndsAt: this.readyEndsAt,
      endsAt: this.endsAt,
      serverNow: this.now(),
      players,
      answeredCount: players.filter((p) => p.answered).length,
      leaderboard: this.ranking(),
      teams: this.teamRanking(),
      teamMode: this.teamMode,
    };
  }

  playerView(playerId: string): PlayerView | null {
    const p = this.players.get(playerId);
    if (!p) return null;
    const ranking = this.ranking();
    const mine = ranking.find((r) => r.id === p.id);
    const ans = p.answers[this.qIndex];
    const q = this.question;
    return {
      phase: this.phase,
      gameId: this.id,
      quizTitle: this.quiz.title,
      qIndex: this.qIndex,
      total: this.quiz.questions.length,
      question: this.phase === "lobby" || this.phase === "podium" ? null : this.publicQuestion(),
      correct: this.revealed() ? q!.correct : null,
      readyEndsAt: this.readyEndsAt,
      endsAt: this.endsAt,
      serverNow: this.now(),
      teamMode: this.teamMode,
      me: {
        id: p.id,
        name: p.name,
        team: p.team,
        score: p.score,
        rank: mine?.rank ?? 0,
        playerCount: this.players.size,
        answered: !!ans,
        choice: ans?.choice ?? null,
        lastPoints: p.lastPoints,
        lastCorrect: this.revealed() && q ? isCorrect(q, ans?.choice ?? null) : null,
      },
      podium: this.phase === "podium" ? ranking.slice(0, 5) : [],
    };
  }

  /** Snapshot saved to data/results when the game ends. */
  resultSnapshot() {
    return {
      gameId: this.id,
      quizId: this.quiz.id,
      quizTitle: this.quiz.title,
      finishedAt: new Date(this.now()).toISOString(),
      ranking: this.ranking().map(({ name, team, score, rank }) => ({ rank, name, team, score })),
      teams: this.teamRanking(),
    };
  }
}
