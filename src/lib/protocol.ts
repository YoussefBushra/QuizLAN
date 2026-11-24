/** Socket.IO message shapes shared by the LAN server, host screen and player page. */

export type GamePhase = "lobby" | "ready" | "question" | "reveal" | "leaderboard" | "podium";

export interface PublicQuestion {
  text: string;
  choices: string[];
  seconds: number;
  points: number;
  image?: string;
}

export interface RankedEntry {
  id: string;
  name: string;
  score: number;
  rank: number;
  /** Points gained on the last question. */
  lastPoints: number;
  /** Rank before the last question (for up/down arrows). */
  prevRank: number | null;
  team?: string;
}

export interface TeamEntry {
  team: string;
  score: number;
  /** Team score before the last question (for the reorder animation). */
  prevScore: number;
  members: number;
  rank: number;
}

export interface HostPlayer {
  id: string;
  name: string;
  team?: string;
  score: number;
  connected: boolean;
  answered: boolean;
}

export interface HostView {
  phase: GamePhase;
  gameId: string;
  quizTitle: string;
  qIndex: number;
  total: number;
  question: PublicQuestion | null;
  /** Only filled in reveal/leaderboard/podium. */
  correct: number | null;
  distribution: number[] | null;
  readyEndsAt: number | null;
  endsAt: number | null;
  serverNow: number;
  players: HostPlayer[];
  answeredCount: number;
  leaderboard: RankedEntry[];
  teams: TeamEntry[];
  teamMode: boolean;
}

export interface PlayerView {
  phase: GamePhase;
  gameId: string;
  quizTitle: string;
  qIndex: number;
  total: number;
  question: PublicQuestion | null;
  correct: number | null;
  readyEndsAt: number | null;
  endsAt: number | null;
  serverNow: number;
  teamMode: boolean;
  me: {
    id: string;
    name: string;
    team?: string;
    score: number;
    rank: number;
    playerCount: number;
    answered: boolean;
    choice: number | null;
    lastPoints: number;
    lastCorrect: boolean | null;
  };
  podium: RankedEntry[];
}

export interface JoinRequest {
  playerId: string;
  name: string;
  team?: string;
}

export type Ack<T = object> = (res: ({ ok: true } & T) | { ok: false; error: string }) => void;

export interface ServerInfo {
  urls: string[];
  port: number;
  primaryUrl: string;
}
