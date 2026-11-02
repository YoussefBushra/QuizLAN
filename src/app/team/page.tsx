"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Download, FileUp, KeyRound, Loader2, Lock, RotateCcw, ShieldCheck, Trophy, X } from "lucide-react";
import { toast } from "sonner";
import { Stage } from "@/components/game/stage";
import { AnswerTile, TileShape, TILE_BG } from "@/components/game/tiles";
import { TimeBar } from "@/components/game/countdown";
import { QR } from "@/components/game/qr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buildSchedule, positionAt, scheduleDuration } from "@/lib/engine";
import { useI18n } from "@/lib/i18n";
import { buildResult, encodeResult, isContestPack, openPack, WrongCodeError, type ContestPack } from "@/lib/pack";
import { packFromHash } from "@/lib/packlink";
import type { AnswerRecord, Quiz } from "@/lib/types";
import { burst, celebrate } from "@/lib/confetti";
import { sfx, unlockAudio } from "@/lib/sound";
import { cn } from "@/lib/utils";

const isStatic = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const KEY = "cq-team";

interface TeamState {
  pack: ContestPack;
  team: string;
  code?: string;
  startedAt?: number;
  answers: (AnswerRecord | null)[];
}

function load(): TeamState | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as TeamState | null;
    return s && isContestPack(s.pack) ? s : null;
  } catch {
    return null;
  }
}

function persist(s: TeamState | null) {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch {}
}

export default function TeamPage() {
  const { t } = useI18n();
  const [state, setState] = useState<TeamState | null | undefined>(undefined);
  const [quiz, setQuiz] = useState<Quiz | null>(null);

  const update = useCallback((s: TeamState | null) => {
    persist(s);
    setState(s);
  }, []);

  // Restore saved state; accept a pack from the link (#pack=…); register the offline service worker.
  useEffect(() => {
    const saved = load();
    const fromLink = packFromHash(window.location.hash);
    if (fromLink) history.replaceState(null, "", window.location.pathname);
    const fresh = fromLink && (!saved || saved.pack.packId !== fromLink.packId);
    const initial = fresh ? { pack: fromLink, team: saved?.team ?? "", answers: [] } : saved;
    if (fresh) {
      persist(initial);
      toast.success(t("packLoaded"));
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore from localStorage after hydration
    setState(initial);
    if (isStatic && "serviceWorker" in navigator) {
      navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` }).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once
  }, []);

  // Re-open the pack after a reload if it was already unlocked.
  useEffect(() => {
    if (!state?.code || quiz) return;
    openPack(state.pack, state.code)
      .then(setQuiz)
      .catch(() => update({ ...state, code: undefined, startedAt: undefined }));
  }, [state, quiz, update]);

  if (state === undefined) {
    return (
      <Stage className="items-center justify-center">
        <Loader2 className="size-10 animate-spin" />
      </Stage>
    );
  }

  let body: React.ReactNode;
  if (!state) body = <LoadPack onLoaded={(pack) => update({ pack, team: "", answers: [] })} />;
  else if (!state.code || !quiz) body = <Unlock state={state} onUnlocked={(code, q, team) => { setQuiz(q); update({ ...state, team, code }); }} onReset={() => update(null)} />;
  else if (!state.startedAt) body = <ReadyToStart state={state} quiz={quiz} onStart={() => update({ ...state, startedAt: Date.now(), answers: [] })} />;
  else body = <Run state={state} quiz={quiz} onAnswer={(answers) => update({ ...state, answers })} onReset={() => { setQuiz(null); update(null); }} />;

  return <Stage className="px-4 pb-6">{body}</Stage>;
}

/* ------------------------------------------------------------------ */

function LoadPack({ onLoaded }: { onLoaded: (p: ContestPack) => void }) {
  const { t } = useI18n();
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const accept = (data: unknown) => {
    if (!isContestPack(data)) throw new Error(t("invalidPack"));
    onLoaded(data);
    toast.success(t("packLoaded"));
  };

  return (
    <Card>
      <h1 className="text-center text-3xl font-black">{t("teamApp")}</h1>
      <p className="text-center font-semibold text-muted-foreground">{t("loadPack")}</p>
      {!isStatic && (
        <Button
          size="xl"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              const r = await fetch("/api/packs/latest");
              const data = await r.json();
              if (!r.ok) throw new Error(data.error);
              accept(data);
            } catch (e) {
              toast.error((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? <Loader2 className="animate-spin" /> : <Download />} {t("fromHost")}
        </Button>
      )}
      <Button size="xl" variant="outline" onClick={() => fileInput.current?.click()}>
        <FileUp /> {t("fromFile")}
      </Button>
      <input
        ref={fileInput}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          try {
            accept(JSON.parse(await f.text()));
          } catch (err) {
            toast.error((err as Error).message || t("invalidPack"));
          }
        }}
      />
      <p className="text-center text-xs text-muted-foreground">{t("installHint")}</p>
    </Card>
  );
}

function Unlock({
  state,
  onUnlocked,
  onReset,
}: {
  state: TeamState;
  onUnlocked: (code: string, quiz: Quiz, team: string) => void;
  onReset: () => void;
}) {
  const { t } = useI18n();
  const [team, setTeam] = useState(state.team);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={async (e) => {
          e.preventDefault();
          unlockAudio();
          setBusy(true);
          setError(null);
          try {
            const quiz = await openPack(state.pack, code);
            sfx.correct();
            onUnlocked(code, quiz, team.trim());
          } catch (err) {
            setError(err instanceof WrongCodeError ? t("wrongCode") : (err as Error).message);
            sfx.wrong();
          } finally {
            setBusy(false);
          }
        }}
        className="flex w-full max-w-sm flex-col gap-4 rounded-3xl bg-white p-6 text-foreground shadow-2xl"
      >
        <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-3 text-emerald-800">
          <ShieldCheck className="size-6 shrink-0" />
          <div>
            <div dir="auto" className="font-black">
              {state.pack.title}
            </div>
            <div className="text-xs font-semibold">
              {state.pack.questionCount} {t("questions")} · {t("packSavedOffline")}
            </div>
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="team">{t("teamName")}</Label>
          <Input id="team" dir="auto" maxLength={30} value={team} onChange={(e) => setTeam(e.target.value)} className="h-12 text-center text-lg font-bold" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="code">
            <KeyRound className="size-4" /> {t("enterCode")}
          </Label>
          <Input
            id="code"
            dir="ltr"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="h-16 text-center font-mono text-3xl font-black tracking-[0.3em]"
            placeholder="••••••"
          />
        </div>
        {error && <p className="rounded-lg bg-red-50 p-3 text-center text-sm font-bold text-red-600">{error}</p>}
        <Button type="submit" size="xl" disabled={busy || !team.trim() || code.replace(/\W/g, "").length < 4}>
          {busy ? <Loader2 className="animate-spin" /> : <Lock />} {busy ? t("unlocking") : t("unlock")}
        </Button>
      </motion.form>
      <Button
        variant="glass"
        size="sm"
        onClick={() => {
          if (confirm(t("confirmReset"))) onReset();
        }}
      >
        <RotateCcw /> {t("otherPack")}
      </Button>
    </div>
  );
}

function ReadyToStart({ state, quiz, onStart }: { state: TeamState; quiz: Quiz; onStart: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
      <p dir="auto" className="text-2xl font-black">
        {quiz.title}
      </p>
      <p dir="auto" className="rounded-2xl bg-white/15 px-5 py-2 text-xl font-extrabold">
        {state.team}
      </p>
      <p className="max-w-xs text-lg font-bold text-white/85">{t("tapStartOnGo")}</p>
      <motion.button
        type="button"
        onClick={() => {
          unlockAudio();
          sfx.go();
          navigator.vibrate?.(60);
          onStart();
        }}
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ repeat: Infinity, duration: 1.4 }}
        whileTap={{ scale: 0.9 }}
        className="grid size-56 place-items-center rounded-full bg-accent text-5xl font-black text-accent-foreground shadow-[0_10px_0_0_oklch(0.65_0.14_70),0_0_60px_oklch(0.86_0.15_85/0.6)]"
      >
        {t("startBtn")}
      </motion.button>
      <p className="text-sm text-white/70">{t("doNotClose")}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

function Run({
  state,
  quiz,
  onAnswer,
  onReset,
}: {
  state: TeamState;
  quiz: Quiz;
  onAnswer: (answers: (AnswerRecord | null)[]) => void;
  onReset: () => void;
}) {
  const { t } = useI18n();
  const schedule = useMemo(() => buildSchedule(quiz.questions, state.pack.timing), [quiz, state.pack.timing]);
  const now = useNow(true);
  const pos = positionAt(schedule, Math.min(now - state.startedAt!, scheduleDuration(schedule)));
  const q = quiz.questions[pos.index];
  const myAnswer = state.answers[pos.index];

  // Keep the screen awake during the contest (where supported).
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request("screen").then((l) => (lock = l)).catch(() => {});
    return () => void lock?.release().catch(() => {});
  }, []);

  // Sounds on phase changes.
  const phaseKey = `${pos.index}-${pos.phase}`;
  const last = useRef(phaseKey);
  useEffect(() => {
    if (last.current === phaseKey) return;
    last.current = phaseKey;
    if (pos.phase === "answer") sfx.pop();
    if (pos.phase === "reveal" && q) {
      if (myAnswer && myAnswer.choice === q.correct) {
        sfx.correct();
        burst();
      } else sfx.wrong();
    }
    if (pos.phase === "done") {
      sfx.fanfare();
      celebrate();
    }
  }, [phaseKey, pos.phase, q, myAnswer]);

  const answer = (choice: number) => {
    if (pos.phase !== "answer" || state.answers[pos.index]) return;
    navigator.vibrate?.(30);
    sfx.pop();
    const answers = [...state.answers];
    answers[pos.index] = { choice, elapsedMs: Math.round(pos.answerElapsedMs) };
    onAnswer(answers);
  };

  if (pos.phase === "done" || !q) {
    const answers = quiz.questions.map((_, i) => state.answers[i] ?? { choice: null, elapsedMs: 0 });
    const result = buildResult(state.pack, quiz, state.code!, state.team, answers);
    return <Final result={result} total={quiz.questions.length} onReset={onReset} />;
  }

  const header = (
    <div className="flex items-center justify-between text-sm font-bold text-white/80">
      <span>
        {t("question")} {pos.index + 1} {t("of")} {quiz.questions.length}
      </span>
      <span dir="auto">{state.team}</span>
    </div>
  );

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={phaseKey + (myAnswer ? "-a" : "")}
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-4"
      >
        {header}
        {pos.phase === "ready" && (
          <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
            <p className="text-xl font-bold text-accent">{t("getReady")}</p>
            <h2 dir="auto" className="text-3xl leading-snug font-black text-shadow">
              {q.text}
            </h2>
            <div className="grid size-24 place-items-center rounded-full bg-white text-5xl font-black text-primary">
              {Math.max(1, Math.ceil(pos.remainingMs / 1000))}
            </div>
          </div>
        )}

        {pos.phase === "answer" && !myAnswer && (
          <>
            <TimeBar msLeft={pos.remainingMs} totalMs={q.seconds * 1000} />
            <div className="flex items-center justify-between">
              <h2 dir="auto" className="flex-1 text-xl leading-snug font-black">
                {q.text}
              </h2>
              <span className="ms-3 grid size-12 shrink-0 place-items-center rounded-full bg-white/15 text-xl font-black tabular-nums">
                {Math.ceil(pos.remainingMs / 1000)}
              </span>
            </div>
            {q.image && (
              // eslint-disable-next-line @next/next/no-img-element -- inline data URL
              <img src={q.image} alt="" className="mx-auto max-h-44 rounded-xl object-contain" />
            )}
            <div className={cn("grid flex-1 gap-3", q.choices.length > 2 ? "grid-cols-2" : "grid-cols-1")}>
              {q.choices.map((c, i) => (
                <motion.button
                  key={i}
                  type="button"
                  onClick={() => answer(i)}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileTap={{ scale: 0.92, y: 4 }}
                  transition={{ delay: i * 0.04 }}
                  className={cn("flex min-h-28 flex-col items-center justify-center gap-2 rounded-3xl p-3 text-white shadow-lg", TILE_BG[i])}
                >
                  <TileShape index={i} className="size-10" />
                  <span dir="auto" className="line-clamp-3 text-center text-base leading-tight font-extrabold text-shadow">
                    {c}
                  </span>
                </motion.button>
              ))}
            </div>
          </>
        )}

        {pos.phase === "answer" && myAnswer && (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
            <div className={cn("grid size-28 place-items-center rounded-3xl text-white shadow-2xl", TILE_BG[myAnswer.choice ?? 0])}>
              <TileShape index={myAnswer.choice ?? 0} className="size-14" />
            </div>
            <h2 className="text-3xl font-black">{t("answerSent")}</h2>
            <p className="font-bold text-white/75">
              {t("timeLeft")}: {Math.ceil(pos.remainingMs / 1000)}
            </p>
          </div>
        )}

        {pos.phase === "reveal" && (
          <div
            className={cn(
              "-mx-4 -mb-6 flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center",
              myAnswer?.choice === q.correct ? "bg-emerald-500/90" : "bg-red-500/85",
            )}
          >
            <div className="grid size-24 place-items-center rounded-full bg-white">
              {myAnswer?.choice === q.correct ? (
                <Check className="size-14 stroke-[4] text-emerald-600" />
              ) : (
                <X className="size-14 stroke-[4] text-red-600" />
              )}
            </div>
            <h2 className="text-4xl font-black text-shadow">
              {myAnswer?.choice === q.correct ? t("correct") : myAnswer ? t("wrong") : t("noAnswer")}
            </h2>
            <div className="w-full max-w-sm">
              <AnswerTile index={q.correct} label={q.choices[q.correct]} state="correct" />
            </div>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

function Final({ result, total, onReset }: { result: ReturnType<typeof buildResult>; total: number; onReset: () => void }) {
  const { t } = useI18n();
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center gap-5 pt-4 text-center">
      <Trophy className="size-16 text-amber-300 drop-shadow-xl" />
      <p dir="auto" className="text-xl font-extrabold">
        {result.team}
      </p>
      <p className="text-lg font-bold text-white/80">{t("finalScore")}</p>
      <motion.p initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="text-7xl font-black tabular-nums text-shadow">
        {result.score.toLocaleString()}
      </motion.p>
      <p className="font-bold text-white/85">
        {result.correct} / {total} {t("correctAnswers")}
      </p>
      <div className="w-full rounded-3xl bg-white p-5 text-foreground shadow-2xl">
        <p className="text-sm font-bold text-muted-foreground">{t("announce")}</p>
        <p dir="ltr" className="mt-2 font-mono text-5xl font-black tracking-[0.25em] text-primary">
          {result.code}
        </p>
      </div>
      <p className="text-sm font-semibold text-white/80">{t("showQr")}</p>
      <QR value={encodeResult(result)} size={220} />
      <Button
        variant="glass"
        size="sm"
        className="mt-4"
        onClick={() => {
          if (confirm(t("confirmReset"))) onReset();
        }}
      >
        <RotateCcw /> {t("resetContest")}
      </Button>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex w-full max-w-sm flex-col gap-4 rounded-3xl bg-white p-6 text-foreground shadow-2xl"
      >
        {children}
      </motion.div>
    </div>
  );
}
