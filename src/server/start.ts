/**
 * Church Quiz server: one process on the host laptop that serves
 *  - the Next.js UI (host screen, player page, editor, offline team app),
 *  - a small JSON API (quizzes, offline contests, results),
 *  - Socket.IO for the live LAN game.
 *
 * Admin/host actions are only accepted from the laptop itself (localhost), so a
 * player on the Wi-Fi can't open the editor or read an offline contest's start code.
 * Set ALLOW_REMOTE_HOST=1 to lift that restriction.
 */
import { createServer } from "node:http";
import os from "node:os";
import path from "node:path";
import express, { type NextFunction, type Request, type Response } from "express";
import next from "next";
import { Server as IOServer, type Socket } from "socket.io";
import { Game } from "../lib/game";
import { DEFAULT_TIMING } from "../lib/engine";
import { createPack, generateStartCode } from "../lib/pack";
import type { Ack, JoinRequest, ServerInfo } from "../lib/protocol";
import * as store from "../lib/store";

// Set by startServer(); module-level so the request/socket handlers can read them.
let port = 3000;
let allowRemoteHost = false;

/* ---------------- helpers ---------------- */

function isLoopback(addr: string | undefined) {
  return !!addr && (addr === "::1" || addr.startsWith("127.") || addr === "::ffff:127.0.0.1");
}

function lanAddresses(): string[] {
  const out: string[] = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list ?? []) {
      if (a.family === "IPv4" && !a.internal) out.push(a.address);
    }
  }
  // Prefer typical home/travel-router ranges first.
  return out.sort((a, b) => score(b) - score(a));
  function score(ip: string) {
    return ip.startsWith("192.168.") ? 3 : ip.startsWith("10.") ? 2 : ip.startsWith("172.") ? 1 : 0;
  }
}

function serverInfo(): ServerInfo {
  const urls = lanAddresses().map((ip) => `http://${ip}:${port}`);
  return { urls, port, primaryUrl: urls[0] ?? `http://localhost:${port}` };
}

function hostOnly(req: Request, res: Response, nextFn: NextFunction) {
  if (allowRemoteHost || isLoopback(req.socket.remoteAddress)) return nextFn();
  res.status(403).json({ error: "This action is only available on the host laptop." });
}

type Handler = (req: Request, res: Response) => Promise<unknown>;
const wrap = (fn: Handler) => (req: Request, res: Response) =>
  fn(req, res).catch((e: Error) => res.status(400).json({ error: e.message }));

/* ---------------- live game ---------------- */

let game: Game | null = null;
let io: IOServer;

function broadcast() {
  if (!game) return;
  io.to("host").emit("host:state", game.hostView());
  for (const [id, socket] of io.of("/").sockets) {
    const pid = socket.data.playerId as string | undefined;
    if (!pid) continue;
    const view = game.playerView(pid);
    if (view) socket.emit("player:state", view);
    else socket.emit("player:kicked");
    void id;
  }
}

function attachSocketHandlers(socket: Socket) {
  const isHost = allowRemoteHost || isLoopback(socket.handshake.address);

  socket.on("host:hello", (ack: Ack<{ active: boolean }>) => {
    if (!isHost) return ack({ ok: false, error: "Host screen must run on the host laptop" });
    socket.join("host");
    ack({ ok: true, active: !!game && game.phase !== "podium" });
    if (game) socket.emit("host:state", game.hostView());
  });

  socket.on("host:create", async (quizId: string, ack: Ack) => {
    try {
      if (!isHost) throw new Error("Not allowed");
      const quiz = await store.getQuiz(quizId);
      if (!quiz) throw new Error("Quiz not found");
      game?.dispose();
      io.emit("game:reset");
      game = new Game(quiz, {
        onChange: broadcast,
        onFinish: (g) => void store.saveGameResult(g.resultSnapshot()).catch(console.error),
      });
      socket.join("host");
      ack({ ok: true });
      broadcast();
    } catch (e) {
      ack({ ok: false, error: (e as Error).message });
    }
  });

  const hostAction = (event: string, fn: (g: Game, arg?: string) => void) =>
    socket.on(event, (arg?: string) => {
      if (isHost && game) fn(game, arg);
    });
  hostAction("host:next", (g) => g.next());
  hostAction("host:kick", (g, id) => id && g.kick(id));
  hostAction("host:end", (g) => {
    g.dispose();
    game = null;
    io.emit("game:reset");
  });

  socket.on("player:join", (req: JoinRequest, ack: Ack<{ gameId: string }>) => {
    try {
      if (!game) throw new Error("No game is running yet. Wait for the host.");
      if (typeof req?.playerId !== "string" || req.playerId.length < 6) throw new Error("Bad request");
      if (!game.players.has(req.playerId) && game.phase === "podium") throw new Error("The game has finished");
      socket.data.playerId = req.playerId;
      game.join({ playerId: req.playerId, name: String(req.name ?? ""), team: req.team ? String(req.team) : undefined });
      ack({ ok: true, gameId: game.id });
      broadcast();
    } catch (e) {
      socket.data.playerId = undefined;
      ack({ ok: false, error: (e as Error).message });
    }
  });

  socket.on("player:answer", (msg: { qIndex: number; choice: number }, ack: Ack<{ points: number }>) => {
    try {
      const pid = socket.data.playerId as string | undefined;
      if (!game || !pid) throw new Error("Not in a game");
      game.answer(pid, Number(msg?.qIndex), Number(msg?.choice));
      ack({ ok: true, points: 0 }); // points are revealed later, not straight away
    } catch (e) {
      ack({ ok: false, error: (e as Error).message });
    }
  });

  socket.on("disconnect", () => {
    const pid = socket.data.playerId as string | undefined;
    if (!pid || !game) return;
    // Only mark offline if no other socket of the same player is still connected.
    const stillHere = [...io.of("/").sockets.values()].some((s) => s.id !== socket.id && s.data.playerId === pid);
    if (!stillHere) game.disconnect(pid);
  });
}

/* ---------------- API ---------------- */

function buildApi() {
  const api = express.Router();
  api.use(express.json({ limit: "20mb" }));

  api.get("/info", (_req, res) => res.json(serverInfo()));

  // Quizzes (host only)
  api.get("/quizzes", hostOnly, wrap(async (_req, res) => res.json(await store.listQuizzes())));
  api.get(
    "/quizzes/:id",
    hostOnly,
    wrap(async (req, res) => {
      const q = await store.getQuiz(String(req.params.id));
      return q ? res.json(q) : res.status(404).json({ error: "Not found" });
    }),
  );
  api.put("/quizzes/:id", hostOnly, wrap(async (req, res) => res.json(await store.saveQuiz({ ...req.body, id: req.params.id }))));
  api.post("/quizzes", hostOnly, wrap(async (req, res) => res.json(await store.saveQuiz({ ...req.body, id: undefined }))));
  api.delete("/quizzes/:id", hostOnly, wrap(async (req, res) => res.json(await store.deleteQuiz(String(req.params.id)))));

  // Offline contests (host only — they contain the start code)
  api.get("/contests", hostOnly, wrap(async (_req, res) => res.json(await store.listContests())));
  api.post(
    "/contests",
    hostOnly,
    wrap(async (req, res) => {
      const quiz = await store.getQuiz(String(req.body?.quizId ?? ""));
      if (!quiz) throw new Error("Quiz not found");
      const timing = {
        readySeconds: Number(req.body?.readySeconds) || DEFAULT_TIMING.readySeconds,
        revealSeconds: Number(req.body?.revealSeconds) || DEFAULT_TIMING.revealSeconds,
      };
      const startCode = generateStartCode();
      const pack = await createPack(quiz, startCode, timing);
      const contest: store.Contest = {
        packId: pack.packId,
        quizId: quiz.id,
        title: quiz.title,
        startCode,
        createdAt: Date.now(),
        pack,
        results: [],
      };
      await store.saveContest(contest);
      return res.json(contest);
    }),
  );
  api.get(
    "/contests/:id",
    hostOnly,
    wrap(async (req, res) => {
      const c = await store.getContest(String(req.params.id));
      if (!c) return res.status(404).json({ error: "Not found" });
      const quiz = await store.getQuiz(c.quizId);
      return res.json({ ...c, quiz });
    }),
  );
  api.put(
    "/contests/:id/results",
    hostOnly,
    wrap(async (req, res) => {
      const c = await store.getContest(String(req.params.id));
      if (!c) return res.status(404).json({ error: "Not found" });
      c.results = Array.isArray(req.body) ? req.body : [];
      await store.saveContest(c);
      return res.json(c);
    }),
  );
  api.delete("/contests/:id", hostOnly, wrap(async (req, res) => res.json(await store.deleteContest(String(req.params.id)))));

  // Public: team leaders download the encrypted pack (useless without the start code).
  api.get(
    "/packs/:id",
    wrap(async (req, res) => {
      const id = String(req.params.id);
      const c = id === "latest" ? (await store.listContests())[0] : await store.getContest(id);
      if (!c) return res.status(404).json({ error: "No offline contest has been created yet" });
      res.setHeader("Content-Disposition", `attachment; filename="${c.packId}.quizpack.json"`);
      return res.json(c.pack);
    }),
  );

  api.get("/results", hostOnly, wrap(async (_req, res) => res.json(await store.listGameResults())));
  return api;
}

/* ---------------- boot ---------------- */

export interface StartOptions {
  /** Preferred port; if busy, the next free one up to +10 is used. */
  port?: number;
  /** Folder that contains the Next.js app (.next, public). */
  dir?: string;
  /** Folder for quizzes, contests and results. */
  dataDir?: string;
  dev?: boolean;
  allowRemoteHost?: boolean;
  /** Print the addresses to the console. */
  log?: boolean;
}

export interface RunningServer {
  port: number;
  url: string;
  close: () => Promise<void>;
}

function listen(server: ReturnType<typeof createServer>, p: number): Promise<number> {
  return new Promise((resolve, reject) => {
    const onError = (e: NodeJS.ErrnoException) => {
      server.off("listening", onListening);
      reject(e);
    };
    const onListening = () => {
      server.off("error", onError);
      resolve(p);
    };
    server.once("error", onError);
    server.once("listening", onListening);
    server.listen(p, "0.0.0.0");
  });
}

export async function startServer(opts: StartOptions = {}): Promise<RunningServer> {
  const preferred = opts.port ?? 3000;
  allowRemoteHost = !!opts.allowRemoteHost;
  if (opts.dataDir) store.setDataDir(opts.dataDir);
  await store.seedSamples(path.join(opts.dir ?? process.cwd(), "data", "quizzes"));

  const nextApp = next({ dev: !!opts.dev, dir: opts.dir, port: preferred });
  const handle = nextApp.getRequestHandler();
  await nextApp.prepare();

  const app = express();
  app.disable("x-powered-by");
  app.use("/api", buildApi());
  app.all("/{*path}", (req, res) => handle(req, res));

  const httpServer = createServer(app);
  io = new IOServer(httpServer, { cors: { origin: false } });
  io.on("connection", attachSocketHandlers);

  let bound = 0;
  for (let p = preferred; p <= preferred + 10 && !bound; p++) {
    try {
      bound = await listen(httpServer, p);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EADDRINUSE") throw e;
    }
  }
  if (!bound) throw new Error(`Ports ${preferred}–${preferred + 10} are all in use`);
  port = bound;

  if (opts.log !== false) {
    const info = serverInfo();
    console.log("\n  ✝  Church Quiz is running\n");
    console.log(`  Host screen (this laptop):  http://localhost:${port}/host`);
    console.log(`  Quiz editor:                http://localhost:${port}/editor`);
    for (const u of info.urls) console.log(`  Players join at:            ${u}/play`);
    if (!info.urls.length) console.log("  (No Wi-Fi network found — connect the laptop to the router/hotspot.)");
    console.log("");
  }

  return {
    port,
    url: `http://localhost:${port}`,
    close: () =>
      new Promise<void>((resolve) => {
        game?.dispose();
        io.close();
        httpServer.close(() => resolve());
      }),
  };
}
