"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2, LogOut, Trophy, WifiOff, X } from "lucide-react";
import { toast } from "sonner";
import { Stage } from "@/components/game/stage";
import { AnswerTile, TileShape, TILE_BG } from "@/components/game/tiles";
import { TimeBar, useMsLeft } from "@/components/game/countdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { translateError, useI18n } from "@/lib/i18n";
import type { PlayerView } from "@/lib/protocol";
import { emitAck, getSocket, useConnected } from "@/lib/socket";
import { burst, celebrate } from "@/lib/confetti";
import { sfx, unlockAudio } from "@/lib/sound";
import { cn } from "@/lib/utils";

interface Saved {
  id: string;
  name: string;
  team: string;
  joined: boolean;
}

function loadSaved(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem("cq-player") ?? "null") as Saved | null;
    if (s?.id) return s;
  } catch {}
  return { id: `p-${crypto.getRandomValues(new Uint32Array(2)).join("")}`, name: "", team: "", joined: false };
}

function save(s: Saved) {
  try {
    localStorage.setItem("cq-player", JSON.stringify(s));
  } catch {}
}

export default function PlayPage() {
  const { t } = useI18n();
  const connected = useConnected();
  const [me, setMe] = useState<Saved | null>(null);
  const [view, setView] = useState<PlayerView | null>(null);
  const [offset, setOffset] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<number | null>(null);
  const meRef = useRef<Saved | null>(null);
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  });

  useEffect(() => {
    const s = loadSaved();
    meRef.current = s;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore the saved player after hydration
    setMe(s);
  }, []);

  const join = useCallback(async (s: Saved) => {
    setBusy(true);
    setError(null);
    try {
      await emitAck("player:join", { playerId: s.id, name: s.name, team: s.team || undefined });
      const next = { ...s, joined: true };
      meRef.current = next;
      setMe(next);
      save(next);
      sfx.join();
    } catch (e) {
      setError(translateError((e as Error).message, tRef.current));
      if (s.joined) {
        const next = { ...s, joined: false };
        meRef.current = next;
        setMe(next);
        save(next);
      }
    } finally {
      setBusy(false);
    }
  }, []);

  // Socket wiring: state updates, rejoin after reconnect, game resets.
  useEffect(() => {
    const socket = getSocket();
    const onState = (v: PlayerView) => {
      setOffset(v.serverNow - Date.now());
      setView(v);
    };
    const onConnect = () => {
      const s = meRef.current;
      if (s?.joined) void join(s);
    };
    const onReset = () => {
      setView(null);
      const s = meRef.current;
      if (s) {
        const next = { ...s, joined: false };
        meRef.current = next;
        setMe(next);
        save(next);
      }
    };
    const onKicked = () => {
      onReset();
      toast.error(t("removed"));
    };
    socket.on("player:state", onState);
    socket.on("connect", onConnect);
    socket.on("game:reset", onReset);
    socket.on("player:kicked", onKicked);
    if (socket.connected) onConnect();
    return () => {
      socket.off("player:state", onState);
      socket.off("connect", onConnect);
      socket.off("game:reset", onReset);
      socket.off("player:kicked", onKicked);
    };
  }, [join, t]);

  // Feedback sounds when the answer is revealed.
  const phaseKey = view ? `${view.phase}-${view.qIndex}` : "";
  const lastPhase = useRef("");
  useEffect(() => {
    if (!view || phaseKey === lastPhase.current) return;
    lastPhase.current = phaseKey;
    setPending(null);
    if (view.phase === "reveal") {
      if (view.me.lastCorrect) {
        sfx.correct();
        burst();
      } else sfx.wrong();
    }
    if (view.phase === "podium" && view.me.rank <= 3) celebrate();
  }, [phaseKey, view]);

  const answer = async (choice: number) => {
    if (!view || view.me.answered || pending !== null) return;
    unlockAudio();
    setPending(choice);
    sfx.pop();
    navigator.vibrate?.(30);
    try {
      await emitAck("player:answer", { qIndex: view.qIndex, choice });
    } catch (e) {
      setPending(null);
      toast.error(translateError((e as Error).message, t));
    }
  };

  const leave = () => {
    if (!me) return;
    const next = { ...me, joined: false };
    meRef.current = next;
    setMe(next);
    save(next);
    setView(null);
  };

  if (!me) return <Stage className="items-center justify-center"><Loader2 className="size-10 animate-spin" /></Stage>;

  const inGame = me.joined && view;

  return (
    <Stage
      className="px-4 pb-6"
      right={
        inGame ? (
          <Button size="sm" variant="glass" onClick={leave}>
            <LogOut /> {t("leave")}
          </Button>
        ) : null
      }
    >
      {!connected && (
        <div className="mx-auto mb-3 flex items-center gap-2 rounded-full bg-red-500/90 px-4 py-1.5 text-sm font-bold">
          <WifiOff className="size-4" /> {t("reconnecting")}
        </div>
      )}
      {!inGame ? (
        <JoinForm me={me} setMe={setMe} busy={busy} error={error} onJoin={(s) => { unlockAudio(); void join(s); }} />
      ) : (
        <GameScreen view={view} offset={offset} pending={pending} onAnswer={answer} />
      )}
    </Stage>
  );
}

function JoinForm({
  me,
  setMe,
  busy,
  error,
  onJoin,
}: {
  me: Saved;
  setMe: (s: Saved) => void;
  busy: boolean;
  error: string | null;
  onJoin: (s: Saved) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6">
      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (me.name.trim()) onJoin(me);
        }}
        className="flex w-full max-w-sm flex-col gap-4 rounded-3xl bg-white p-6 text-foreground shadow-2xl"
      >
        <h1 className="text-center text-3xl font-black">{t("joinTitle")}</h1>
        <div className="grid gap-2">
          <Label htmlFor="name">{t("yourName")}</Label>
          <Input
            id="name"
            dir="auto"
            autoComplete="nickname"
            maxLength={20}
            value={me.name}
            onChange={(e) => setMe({ ...me, name: e.target.value })}
            className="h-14 text-center text-xl font-bold"
            autoFocus
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="team">{t("teamOptional")}</Label>
          <Input
            id="team"
            dir="auto"
            maxLength={20}
            value={me.team}
            onChange={(e) => setMe({ ...me, team: e.target.value })}
            className="h-12 text-center font-bold"
          />
        </div>
        {error && <p className="rounded-lg bg-red-50 p-3 text-center text-sm font-bold text-red-600">{error}</p>}
        <Button type="submit" size="xl" disabled={busy || !me.name.trim()}>
          {busy ? <Loader2 className="animate-spin" /> : null}
          {busy ? t("joining") : t("join")}
        </Button>
      </motion.form>
      <p className="max-w-sm text-center text-sm font-semibold text-white/70">{t("stayConnected")}</p>
    </div>
  );
}

function GameScreen({
  view,
  offset,
  pending,
  onAnswer,
}: {
  view: PlayerView;
  offset: number;
  pending: number | null;
  onAnswer: (choice: number) => void;
}) {
  const { t } = useI18n();
  const msToOpen = useMsLeft(view.phase === "ready" ? view.readyEndsAt : null, offset);
  const msLeft = useMsLeft(view.phase === "question" ? view.endsAt : null, offset);
  const q = view.question;
  const header = (
    <div className="flex items-center justify-between text-sm font-bold text-white/80">
      <span>
        {t("question")} {view.qIndex + 1} {t("of")} {view.total}
      </span>
      <span dir="auto">
        {view.me.name} · {view.me.score.toLocaleString()} {t("pts")}
      </span>
    </div>
  );

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${view.phase}-${view.qIndex}-${view.me.answered}`}
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-4"
      >
        {view.phase === "lobby" && (
          <Centered>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="grid size-20 place-items-center rounded-full bg-emerald-500 shadow-xl">
              <Check className="size-12 stroke-[3]" />
            </motion.div>
            <h2 className="text-4xl font-black">{t("youreIn")}</h2>
            <p dir="auto" className="rounded-2xl bg-white px-6 py-3 text-3xl font-black text-primary">
              {view.me.name}
            </p>
            {view.me.team && <p dir="auto" className="text-lg font-bold text-white/80">{view.me.team}</p>}
            <p className="text-lg font-semibold text-white/80">{t("seeYourName")}</p>
            <p className="flex items-center gap-2 text-white/70">
              <Loader2 className="size-4 animate-spin" /> {t("waitingForHost")}
            </p>
          </Centered>
        )}

        {view.phase === "ready" && q && (
          <>
            {header}
            <Centered>
              <p className="text-xl font-bold text-accent">{t("getReady")}</p>
              <h2 dir="auto" className="text-3xl leading-snug font-black text-shadow">
                {q.text}
              </h2>
              <motion.div
                key={Math.ceil(msToOpen / 1000)}
                initial={{ scale: 1.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="grid size-24 place-items-center rounded-full bg-white text-5xl font-black text-primary"
              >
                {Math.max(1, Math.ceil(msToOpen / 1000))}
              </motion.div>
            </Centered>
          </>
        )}

        {view.phase === "question" && q && !view.me.answered && pending === null && (
          <>
            {header}
            <TimeBar msLeft={msLeft} totalMs={q.seconds * 1000} />
            <p dir="auto" className="text-center text-lg leading-snug font-bold">
              {q.text}
            </p>
            <div className={cn("grid flex-1 gap-3", q.choices.length > 2 ? "grid-cols-2" : "grid-cols-1")}>
              {q.choices.map((c, i) => (
                <PhoneTile key={i} index={i} label={c} onClick={() => onAnswer(i)} />
              ))}
            </div>
          </>
        )}

        {view.phase === "question" && q && (view.me.answered || pending !== null) && (
          <>
            {header}
            <Centered>
              <div className={cn("grid size-28 place-items-center rounded-3xl text-white shadow-2xl", TILE_BG[(view.me.choice ?? pending ?? 0) % 4])}>
                <TileShape index={view.me.choice ?? pending ?? 0} className="size-14" />
              </div>
              <h2 className="text-3xl font-black">{t("answerSent")}</h2>
              <p className="flex items-center gap-2 text-white/75">
                <Loader2 className="size-4 animate-spin" /> {t("waitingOthers")}
              </p>
            </Centered>
          </>
        )}

        {(view.phase === "reveal" || view.phase === "leaderboard") && (
          <Feedback view={view} />
        )}

        {view.phase === "podium" && (
          <Centered>
            <Trophy className={cn("size-24 drop-shadow-xl", view.me.rank <= 3 ? "text-amber-300" : "text-white/80")} />
            <p className="text-lg font-bold text-white/80">{t("finalRank")}</p>
            <p className="text-7xl font-black text-shadow">#{view.me.rank}</p>
            <p className="text-2xl font-extrabold">
              {view.me.score.toLocaleString()} {t("points")}
            </p>
            <p className="text-xl font-bold text-accent">{view.me.rank <= 3 ? t("wellDone") : t("thanksForPlaying")}</p>
          </Centered>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

function PhoneTile({ index, label, onClick }: { index: number; label: string; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      whileTap={{ scale: 0.92, y: 4 }}
      transition={{ type: "spring", stiffness: 400, damping: 22, delay: index * 0.04 }}
      className={cn(
        "flex min-h-32 flex-col items-center justify-center gap-2 rounded-3xl p-3 text-white",
        TILE_BG[index],
        ["shadow-[0_6px_0_0_oklch(0.47_0.2_22)]", "shadow-[0_6px_0_0_oklch(0.42_0.17_255)]", "shadow-[0_6px_0_0_oklch(0.62_0.15_70)]", "shadow-[0_6px_0_0_oklch(0.47_0.15_150)]"][index],
      )}
    >
      <TileShape index={index} className="size-12 drop-shadow" />
      <span dir="auto" className="line-clamp-3 text-center text-base leading-tight font-extrabold text-shadow">
        {label}
      </span>
    </motion.button>
  );
}

function Feedback({ view }: { view: PlayerView }) {
  const { t } = useI18n();
  const correct = view.me.lastCorrect;
  const noAnswer = view.me.choice === null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "-mx-4 -mb-6 flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center",
        correct ? "bg-emerald-500/90" : "bg-red-500/85",
      )}
    >
      <motion.div
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 14 }}
        className="grid size-24 place-items-center rounded-full bg-white"
      >
        {correct ? <Check className="size-14 stroke-[4] text-emerald-600" /> : <X className="size-14 stroke-[4] text-red-600" />}
      </motion.div>
      <h2 className="text-4xl font-black text-shadow">{correct ? t("correct") : noAnswer ? t("noAnswer") : t("wrong")}</h2>
      {correct && (
        <p className="rounded-2xl bg-black/20 px-6 py-2 text-3xl font-black tabular-nums">+{view.me.lastPoints}</p>
      )}
      {!correct && view.correct !== null && view.question && (
        <div className="w-full max-w-sm">
          <AnswerTile index={view.correct} label={view.question.choices[view.correct]} size="screen" state="correct" />
        </div>
      )}
      <p className="text-xl font-bold">
        {t("place")} <span className="text-3xl font-black">#{view.me.rank}</span> / {view.me.playerCount}
      </p>
      <p className="text-lg font-semibold opacity-90">
        {t("score")}: {view.me.score.toLocaleString()}
      </p>
    </motion.div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">{children}</div>;
}
