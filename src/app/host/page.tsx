"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Expand, HelpCircle, Loader2, MonitorX, Play, Power, Trophy, Users, Volume2, VolumeX, WifiOff } from "lucide-react";
import { toast } from "sonner";
import { Stage } from "@/components/game/stage";
import { AnswerBars, AnswerTile } from "@/components/game/tiles";
import { CountdownRing, useMsLeft, useSecondTick } from "@/components/game/countdown";
import { Leaderboard, TeamBoard } from "@/components/game/leaderboard";
import { Podium } from "@/components/game/podium";
import { QR } from "@/components/game/qr";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useI18n } from "@/lib/i18n";
import type { HostView, ServerInfo } from "@/lib/protocol";
import type { QuizSummary } from "@/lib/types";
import { emitAck, getSocket, useConnected } from "@/lib/socket";
import { isMuted, setMuted, sfx, unlockAudio } from "@/lib/sound";
import { cn } from "@/lib/utils";

export default function HostPage() {
  const { t } = useI18n();
  const connected = useConnected();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [view, setView] = useState<HostView | null>(null);
  const [offset, setOffset] = useState(0);
  const [info, setInfo] = useState<ServerInfo | null>(null);
  const [muted, setMutedState] = useState(false);
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    const socket = getSocket();
    const onState = (v: HostView) => {
      setOffset(v.serverNow - Date.now());
      setView(v);
    };
    const onReset = () => setView(null);
    const hello = () =>
      emitAck<{ active: boolean }>("host:hello")
        .then(() => setAllowed(true))
        .catch(() => setAllowed(false));
    socket.on("host:state", onState);
    socket.on("game:reset", onReset);
    socket.on("connect", hello);
    if (socket.connected) void hello();
    fetch("/api/info")
      .then((r) => r.json())
      .then(setInfo)
      .catch(() => {});
    return () => {
      socket.off("host:state", onState);
      socket.off("game:reset", onReset);
      socket.off("connect", hello);
    };
  }, []);

  const next = useCallback(() => {
    unlockAudio();
    getSocket().emit("host:next");
  }, []);

  // Keyboard: Space / Enter / → advances (handy with a presentation clicker).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!view || view.phase === "podium" || view.phase === "lobby") return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, next]);

  const toggleMute = () => {
    setMuted(!isMuted());
    setMutedState(isMuted());
  };

  const controls = (
    <>
      <Button size="icon" variant="glass" onClick={toggleMute} title={t("sound")}>
        {muted ? <VolumeX /> : <Volume2 />}
      </Button>
      <Button
        size="icon"
        variant="glass"
        title={t("fullscreen")}
        onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())}
      >
        <Expand />
      </Button>
      {view && view.phase !== "podium" && view.phase !== "lobby" && (
        <Button
          size="sm"
          variant="glass"
          title={t("finishNowHint")}
          onClick={() => {
            if (confirm(t("confirmFinishNow"))) {
              unlockAudio();
              getSocket().emit("host:finish");
            }
          }}
        >
          <Trophy /> <span className="max-md:hidden">{t("finishNow")}</span>
        </Button>
      )}
      {view && view.phase !== "podium" && (
        <Button
          size="icon"
          variant="glass"
          title={t("endGame")}
          onClick={() => {
            if (confirm(`${t("endGame")}?`)) getSocket().emit("host:end");
          }}
        >
          <Power />
        </Button>
      )}
    </>
  );

  if (allowed === false) {
    return (
      <Stage className="items-center justify-center gap-4 p-6 text-center">
        <MonitorX className="size-16" />
        <p className="max-w-md text-xl font-bold">{t("hostLocalOnly")}</p>
        <Button asChild variant="white">
          <Link href="/play">{t("homePlayTitle")}</Link>
        </Button>
      </Stage>
    );
  }

  const showPicker = !view || picking;

  return (
    <Stage right={controls} className="px-4 pb-6 sm:px-8">
      {!connected && (
        <div className="mx-auto mb-2 flex items-center gap-2 rounded-full bg-red-500/90 px-4 py-1.5 text-sm font-bold">
          <WifiOff className="size-4" /> {t("reconnecting")}
        </div>
      )}
      {showPicker ? (
        <QuizPicker
          onPick={async (id) => {
            unlockAudio();
            try {
              await emitAck("host:create", id);
              setPicking(false);
            } catch (e) {
              toast.error((e as Error).message);
            }
          }}
        />
      ) : (
        <HostGame view={view} offset={offset} info={info} onNext={next} onNewGame={() => setPicking(true)} />
      )}
    </Stage>
  );
}

function QuizPicker({ onPick }: { onPick: (id: string) => void }) {
  const { t } = useI18n();
  const [quizzes, setQuizzes] = useState<QuizSummary[] | null>(null);
  useEffect(() => {
    fetch("/api/quizzes")
      .then((r) => r.json())
      .then((q) => setQuizzes(Array.isArray(q) ? q : []))
      .catch(() => setQuizzes([]));
  }, []);
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 pt-6">
      <h1 className="text-center text-4xl font-black text-shadow">{t("chooseQuiz")}</h1>
      {!quizzes ? (
        <Loader2 className="mx-auto size-10 animate-spin" />
      ) : quizzes.length === 0 ? (
        <div className="flex flex-col items-center gap-4">
          <p className="text-lg font-semibold text-white/80">{t("noQuizzes")}</p>
          <Button asChild variant="white" size="lg">
            <Link href="/editor">{t("homeEditorTitle")}</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {quizzes.map((q, i) => (
            <motion.button
              key={q.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => onPick(q.id)}
              className="group flex flex-col gap-2 rounded-3xl bg-white p-6 text-start text-foreground shadow-xl transition hover:-translate-y-1"
            >
              <span dir="auto" className="text-2xl font-black">
                {q.title}
              </span>
              {q.description && (
                <span dir="auto" className="line-clamp-2 text-sm text-muted-foreground">
                  {q.description}
                </span>
              )}
              <span className="mt-2 flex items-center justify-between">
                <Badge variant="secondary">
                  {q.questionCount} {t("questions")}
                </Badge>
                <span className="flex items-center gap-1 font-bold text-primary">
                  {t("startLobby")} <ArrowRight className="size-4 rtl:rotate-180" />
                </span>
              </span>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}

function HostGame({
  view,
  offset,
  info,
  onNext,
  onNewGame,
}: {
  view: HostView;
  offset: number;
  info: ServerInfo | null;
  onNext: () => void;
  onNewGame: () => void;
}) {
  const { t } = useI18n();
  const q = view.question;
  const msToOpen = useMsLeft(view.phase === "ready" ? view.readyEndsAt : null, offset);
  const msLeft = useMsLeft(view.phase === "question" ? view.endsAt : null, offset);

  useSecondTick(msLeft, (s) => (s <= 5 ? sfx.lastTicks() : s % 2 ? sfx.tick() : sfx.tock()));

  const prevPlayers = useRef(view.players.length);
  useEffect(() => {
    if (view.players.length > prevPlayers.current) sfx.join();
    prevPlayers.current = view.players.length;
  }, [view.players.length]);

  const lastPhase = useRef(view.phase);
  useEffect(() => {
    if (view.phase === "reveal" && lastPhase.current === "question") sfx.timeUp();
    lastPhase.current = view.phase;
  }, [view.phase]);

  const isLast = view.qIndex + 1 >= view.total;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${view.phase}-${view.qIndex}`}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -24 }}
        transition={{ duration: 0.3 }}
        className="flex flex-1 flex-col gap-6"
      >
        {view.phase === "lobby" && <Lobby view={view} info={info} onStart={onNext} />}

        {view.phase === "ready" && q && (
          <div className="flex flex-1 flex-col items-center justify-center gap-8 text-center">
            <Badge variant="glass" className="px-4 py-1 text-base">
              {t("question")} {view.qIndex + 1} {t("of")} {view.total}
            </Badge>
            <motion.h1
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              dir="auto"
              className="max-w-5xl text-4xl leading-tight font-black text-shadow lg:text-6xl"
            >
              {q.text}
            </motion.h1>
            <div className="h-3 w-full max-w-xl overflow-hidden rounded-full bg-white/15">
              <motion.div
                className="h-full rounded-full bg-accent"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: Math.max(0.1, msToOpen / 1000), ease: "linear" }}
              />
            </div>
            <Button variant="glass" onClick={onNext}>
              {t("skip")} <ArrowRight className="rtl:rotate-180" />
            </Button>
          </div>
        )}

        {(view.phase === "question" || view.phase === "reveal") && q && (
          <>
            <div className="flex items-start justify-between gap-4">
              <Badge variant="glass" className="px-3 py-1 text-sm">
                {view.qIndex + 1} / {view.total}
              </Badge>
              <Button variant={view.phase === "reveal" ? "white" : "glass"} onClick={onNext}>
                {view.phase === "reveal" ? t("leaderboard") : t("skip")} <ArrowRight className="rtl:rotate-180" />
              </Button>
            </div>
            <div className="rounded-3xl bg-white px-6 py-5 text-center shadow-2xl">
              <h1 dir="auto" className="text-3xl leading-tight font-black text-foreground lg:text-5xl">
                {q.text}
              </h1>
            </div>
            <div className="flex flex-1 items-center justify-between gap-6">
              {view.phase === "question" ? (
                <CountdownRing msLeft={msLeft} totalMs={q.seconds * 1000} size={150} />
              ) : (
                <div className="w-[150px]" />
              )}
              <div className="flex flex-1 justify-center">
                {view.phase === "reveal" && view.distribution ? (
                  <AnswerBars distribution={view.distribution} correct={view.correct} />
                ) : q.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- inline data URL
                  <img src={q.image} alt="" className="max-h-[32vh] rounded-2xl object-contain shadow-2xl" />
                ) : null}
              </div>
              <div className="flex w-[150px] flex-col items-center gap-1">
                <span className="text-6xl font-black tabular-nums text-shadow">{view.answeredCount}</span>
                <span className="font-bold text-white/80">{t("answers")}</span>
              </div>
            </div>
            <div className={cn("grid gap-4", q.choices.length > 2 ? "grid-cols-2" : "grid-cols-1 lg:grid-cols-2")}>
              {q.choices.map((c, i) => (
                <AnswerTile
                  key={i}
                  index={i}
                  label={c}
                  state={view.phase === "reveal" ? (i === view.correct ? "correct" : "dimmed") : "idle"}
                />
              ))}
            </div>
          </>
        )}

        {view.phase === "leaderboard" && (
          <div className="flex flex-1 flex-col items-center gap-6 pt-4">
            <div className="flex w-full max-w-3xl items-center justify-between">
              <h1 className="text-4xl font-black text-shadow">{t("leaderboard")}</h1>
              <Button variant="white" size="lg" onClick={onNext}>
                {isLast ? t("showResults") : t("next")} <ArrowRight className="rtl:rotate-180" />
              </Button>
            </div>
            <Boards view={view} />
          </div>
        )}

        {view.phase === "podium" && (
          <div className="flex flex-1 flex-col items-center gap-6">
            <h1 dir="auto" className="text-4xl font-black text-shadow">
              {view.quizTitle}
            </h1>
            {view.teamMode && view.teams.length > 1 ? (
              <Tabs defaultValue="players" className="w-full items-center">
                <TabsList>
                  <TabsTrigger value="players">{t("players")}</TabsTrigger>
                  <TabsTrigger value="teams">{t("teams")}</TabsTrigger>
                </TabsList>
                <TabsContent value="players" className="w-full">
                  <Podium entries={view.leaderboard.slice(0, 3).map((e) => ({ name: e.name, score: e.score, sub: e.team }))} pts={t("pts")} />
                </TabsContent>
                <TabsContent value="teams" className="w-full">
                  <Podium entries={view.teams.slice(0, 3).map((e) => ({ name: e.team, score: e.score }))} pts={t("pts")} />
                </TabsContent>
              </Tabs>
            ) : (
              <Podium entries={view.leaderboard.slice(0, 3).map((e) => ({ name: e.name, score: e.score, sub: e.team }))} pts={t("pts")} />
            )}
            <div className="mt-4 flex gap-3">
              <Button variant="white" size="lg" onClick={onNewGame}>
                <Play /> {t("newGame")}
              </Button>
            </div>
            {view.leaderboard.length > 3 && (
              <div className="w-full pt-4 opacity-90">
                <Leaderboard entries={view.leaderboard.slice(3)} limit={20} pts={t("pts")} highlightFirst={false} animateChanges={false} />
              </div>
            )}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

function Boards({ view }: { view: HostView }) {
  const { t } = useI18n();
  if (!view.teamMode) return <Leaderboard entries={view.leaderboard} pts={t("pts")} />;
  return (
    <Tabs defaultValue="players" className="w-full items-center">
      <TabsList>
        <TabsTrigger value="players">{t("players")}</TabsTrigger>
        <TabsTrigger value="teams">{t("teams")}</TabsTrigger>
      </TabsList>
      <TabsContent value="players" className="w-full">
        <Leaderboard entries={view.leaderboard} pts={t("pts")} />
      </TabsContent>
      <TabsContent value="teams" className="w-full">
        <TeamBoard teams={view.teams} pts={t("pts")} />
      </TabsContent>
    </Tabs>
  );
}

function Lobby({ view, info, onStart }: { view: HostView; info: ServerInfo | null; onStart: () => void }) {
  const { t } = useI18n();
  // The laptop may be on several networks; the host can pick which address the QR code uses.
  const [picked, setPicked] = useState<string | null>(null);
  const base = picked && info?.urls.includes(picked) ? picked : (info?.primaryUrl ?? "");
  const joinUrl = `${base}/play`;
  const pretty = joinUrl.replace(/^https?:\/\//, "");
  const others = (info?.urls ?? []).filter((u) => u !== base);
  return (
    <div className="grid flex-1 gap-8 lg:grid-cols-[auto_1fr]">
      <div className="flex flex-col items-center gap-4 self-start rounded-3xl bg-white p-6 text-foreground shadow-2xl lg:w-[380px]">
        <h1 dir="auto" className="text-center text-2xl font-black">
          {view.quizTitle}
        </h1>
        <p className="font-bold text-muted-foreground">{t("joinAt")}</p>
        <p dir="ltr" className="rounded-xl bg-secondary px-4 py-2 text-center text-2xl font-black break-all text-primary">
          {info ? pretty : "…"}
        </p>
        {info?.urls.length === 0 && <p className="text-center text-sm font-bold text-destructive">{t("noNetworkFound")}</p>}
        <p className="text-sm font-semibold text-muted-foreground">{t("orScan")}</p>
        {info && <QR value={joinUrl} size={240} />}
        {others.length > 0 && (
          <div className="flex w-full flex-col items-center gap-1.5 text-xs">
            <span className="font-semibold text-muted-foreground">{t("otherAddresses")}</span>
            <div className="flex flex-wrap justify-center gap-1.5">
              {others.map((u) => (
                <button
                  key={u}
                  dir="ltr"
                  onClick={() => setPicked(u)}
                  className="rounded-lg bg-secondary px-2 py-1 font-bold text-secondary-foreground hover:bg-primary hover:text-white"
                >
                  {u.replace(/^https?:\/\//, "")}
                </button>
              ))}
            </div>
          </div>
        )}
        <ConnectHelp />
      </div>
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-2xl font-black">
            <span className="grid size-12 place-items-center rounded-2xl bg-white/15">
              <Users />
            </span>
            <span className="tabular-nums">{view.players.length}</span> {t("players")}
          </div>
          <Button size="xl" variant="accent" disabled={view.players.length === 0} onClick={onStart}>
            <Play className="fill-current" /> {t("start")}
          </Button>
        </div>
        {view.players.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-white/25 p-10 text-white/70">
            <Loader2 className="size-8 animate-spin" />
            <p className="text-xl font-bold">{t("waitingPlayers")}</p>
          </div>
        ) : (
          <div className="flex flex-wrap content-start gap-3">
            <AnimatePresence>
              {view.players.map((p) => (
                <motion.button
                  key={p.id}
                  layout
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: p.connected ? 1 : 0.45 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 18 }}
                  title={t("kick")}
                  onClick={() => {
                    if (confirm(`${t("kick")} ${p.name}?`)) getSocket().emit("host:kick", p.id);
                  }}
                  className="rounded-2xl bg-white px-5 py-3 text-xl font-black text-primary shadow-lg transition hover:line-through"
                >
                  <span dir="auto">{p.name}</span>
                  {p.team && <span className="ms-2 text-sm font-bold text-muted-foreground">{p.team}</span>}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

/** "Players can't connect?" checklist for non-technical hosts. */
function ConnectHelp() {
  const { t } = useI18n();
  const steps = [t("connectStep1"), t("connectStep2"), t("connectStep3"), t("connectStep4")];
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <HelpCircle /> {t("cantConnect")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("cantConnect")}</DialogTitle>
          <DialogDescription>{t("connectIntro")}</DialogDescription>
        </DialogHeader>
        <ol className="flex flex-col gap-3">
          {steps.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-black text-primary-foreground">
                {i + 1}
              </span>
              <span className="pt-0.5 font-semibold">{s}</span>
            </li>
          ))}
        </ol>
        <Link href="/docs#help" className="text-sm font-bold text-primary hover:underline">
          {t("homeGuideTitle")} →
        </Link>
      </DialogContent>
    </Dialog>
  );
}
