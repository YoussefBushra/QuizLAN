"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Camera,
  CameraOff,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  Flag,
  KeyRound,
  Loader2,
  Play,
  Plus,
  Share2,
  ShieldAlert,
  Trash2,
  Trophy,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import { Stage } from "@/components/game/stage";
import { AnswerTile } from "@/components/game/tiles";
import { CountdownRing } from "@/components/game/countdown";
import { Podium } from "@/components/game/podium";
import { QR } from "@/components/game/qr";
import { QRScanner } from "@/components/game/qr-scanner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { buildSchedule, positionAt, scheduleDuration } from "@/lib/engine";
import { useI18n } from "@/lib/i18n";
import { decodeResult, verifyCode, verifyResult, type ContestPack } from "@/lib/pack";
import { teamLink } from "@/lib/packlink";
import { SITE_URL } from "@/lib/site";
import type { ServerInfo } from "@/lib/protocol";
import type { Quiz, QuizSummary } from "@/lib/types";
import { sfx, unlockAudio } from "@/lib/sound";
import { cn } from "@/lib/utils";

interface StoredTeamResult {
  team: string;
  score: number;
  correct: number | null;
  verified: "full" | "code" | "manual";
  at: number;
}

interface Contest {
  packId: string;
  quizId: string;
  title: string;
  startCode: string;
  createdAt: number;
  pack: ContestPack;
  results: StoredTeamResult[];
  quiz?: Quiz | null;
}


export default function OfflineHostPage() {
  const { t } = useI18n();
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <Stage className="px-4 pb-8 sm:px-8">
      {selected ? (
        <ContestView packId={selected} onBack={() => setSelected(null)} />
      ) : (
        <ContestList onOpen={setSelected} />
      )}
      <span className="sr-only">{t("offlineContests")}</span>
    </Stage>
  );
}

/* ------------------------------------------------------------------ */

function ContestList({ onOpen }: { onOpen: (id: string) => void }) {
  const { t } = useI18n();
  const [contests, setContests] = useState<Contest[] | null>(null);
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [quizId, setQuizId] = useState("");
  const [busy, setBusy] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  const refresh = useCallback(async () => {
    const [c, q] = await Promise.all([fetch("/api/contests"), fetch("/api/quizzes")]);
    if (c.status === 403) return setForbidden(true);
    setContests(await c.json());
    const qs: QuizSummary[] = await q.json();
    setQuizzes(qs);
    setQuizId((cur) => cur || qs[0]?.id || "");
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data load
    void refresh();
  }, [refresh]);

  if (forbidden) return <p className="m-auto max-w-md text-center text-xl font-bold">{t("hostLocalOnly")}</p>;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 pt-4">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="grid size-16 place-items-center rounded-2xl bg-tile-0 shadow-lg">
          <WifiOff className="size-8" />
        </span>
        <h1 className="text-4xl font-black text-shadow">{t("offlineContests")}</h1>
        <p className="max-w-2xl font-semibold text-white/80">{t("offlineIntro")}</p>
      </div>

      <div className="flex flex-col gap-3 rounded-3xl bg-white p-5 text-foreground shadow-xl sm:flex-row sm:items-end">
        <div className="grid flex-1 gap-2">
          <Label htmlFor="quiz">{t("chooseQuiz")}</Label>
          <select
            id="quiz"
            value={quizId}
            onChange={(e) => setQuizId(e.target.value)}
            className="h-11 rounded-lg border bg-white px-3 font-semibold"
          >
            {quizzes.map((q) => (
              <option key={q.id} value={q.id}>
                {q.title} ({q.questionCount})
              </option>
            ))}
          </select>
        </div>
        <Button
          size="lg"
          disabled={!quizId || busy}
          onClick={async () => {
            setBusy(true);
            try {
              const r = await fetch("/api/contests", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ quizId }),
              });
              const data = await r.json();
              if (!r.ok) throw new Error(data.error);
              onOpen(data.packId);
            } catch (e) {
              toast.error((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? <Loader2 className="animate-spin" /> : <Plus />} {t("createContest")}
        </Button>
      </div>

      {!contests ? (
        <Loader2 className="mx-auto size-8 animate-spin" />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {contests.map((c) => (
            <button
              key={c.packId}
              onClick={() => onOpen(c.packId)}
              className="flex flex-col gap-2 rounded-2xl bg-white/10 p-5 text-start ring-1 ring-white/15 transition hover:bg-white/20"
            >
              <span dir="auto" className="text-xl font-black">
                {c.title}
              </span>
              <span className="flex flex-wrap gap-2 text-sm">
                <Badge variant="glass">{new Date(c.createdAt).toLocaleString()}</Badge>
                <Badge variant="glass">
                  {c.pack.questionCount} {t("questions")}
                </Badge>
                {c.results.length > 0 && (
                  <Badge variant="accent">
                    {c.results.length} {t("teams")}
                  </Badge>
                )}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function ContestView({ packId, onBack }: { packId: string; onBack: () => void }) {
  const { t } = useI18n();
  const [contest, setContest] = useState<Contest | null>(null);
  const [info, setInfo] = useState<ServerInfo | null>(null);

  useEffect(() => {
    fetch(`/api/contests/${packId}`)
      .then((r) => r.json())
      .then(setContest)
      .catch(() => toast.error("Could not load contest"));
    fetch("/api/info")
      .then((r) => r.json())
      .then(setInfo)
      .catch(() => {});
  }, [packId]);

  const saveResults = useCallback(
    async (results: StoredTeamResult[]) => {
      setContest((c) => (c ? { ...c, results } : c));
      await fetch(`/api/contests/${packId}/results`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(results),
      }).catch(() => toast.error("Could not save results"));
    },
    [packId],
  );

  if (!contest) return <Loader2 className="m-auto size-10 animate-spin" />;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="glass" size="sm" onClick={onBack}>
          <ArrowLeft className="rtl:rotate-180" /> {t("back")}
        </Button>
        <h1 dir="auto" className="text-2xl font-black text-shadow sm:text-3xl">
          {contest.title}
        </h1>
        <Button
          variant="glass"
          size="sm"
          onClick={async () => {
            if (!confirm(`${t("delete2")}?`)) return;
            await fetch(`/api/contests/${packId}`, { method: "DELETE" });
            onBack();
          }}
        >
          <Trash2 />
        </Button>
      </div>
      <Tabs defaultValue="share" className="flex-1">
        <TabsList className="mx-auto bg-white/15 text-white/80">
          <TabsTrigger value="share" className="data-[state=active]:text-primary">
            <Share2 /> {t("step1")}
          </TabsTrigger>
          <TabsTrigger value="run" className="data-[state=active]:text-primary">
            <Play /> {t("step2")}
          </TabsTrigger>
          <TabsTrigger value="results" className="data-[state=active]:text-primary">
            <Trophy /> {t("step3")}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="share">
          <ShareTab contest={contest} info={info} />
        </TabsContent>
        <TabsContent value="run" className="flex">
          {contest.quiz ? <RunTab contest={contest} quiz={contest.quiz} /> : <p>Quiz missing</p>}
        </TabsContent>
        <TabsContent value="results">
          {contest.quiz && <ResultsTab contest={contest} quiz={contest.quiz} onSave={saveResults} />}
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* ---------------- 1. share ---------------- */

function ShareTab({ contest, info }: { contest: Contest; info: ServerInfo | null }) {
  const { t } = useI18n();
  // The website that hosts the team app. Defaults to the configured site; editable and remembered.
  const [site, setSite] = useState(SITE_URL);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("cq-site-url");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore saved setting after hydration
      if (saved) setSite(saved);
    } catch {}
  }, []);
  const saveSite = (v: string) => {
    setSite(v);
    try {
      localStorage.setItem("cq-site-url", v);
    } catch {}
  };
  const appUrl = site ? `${site.replace(/\/+$/, "")}/team/` : "";
  const link = useMemo(() => (appUrl ? teamLink(appUrl, contest.pack) : ""), [appUrl, contest.pack]);
  const lanTeamUrl = info ? `${info.primaryUrl}/team` : "";
  const qrFriendly = link.length < 600; // longer links make QR codes too dense to scan; share them by message instead

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t("copied"));
    } catch {
      prompt(t("copyLink"), text);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center font-semibold text-white/80">{t("step1Desc")}</p>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col items-center gap-4 rounded-3xl bg-white p-6 text-foreground shadow-xl">
          <h2 className="text-xl font-black">{t("teamAppLink")}</h2>
          <p className="text-center text-sm text-muted-foreground">{t("installHint")}</p>
          <div className="grid w-full gap-1.5">
            <Label htmlFor="site">{t("websiteAddress")}</Label>
            <Input
              id="site"
              dir="ltr"
              placeholder="https://church-quiz.vercel.app"
              value={site}
              onChange={(e) => saveSite(e.target.value.trim())}
            />
          </div>
          {appUrl && (qrFriendly ? <QR value={link} size={230} /> : <QR value={appUrl} size={230} />)}
          <div className="flex flex-wrap justify-center gap-2">
            <Button disabled={!link} onClick={() => copy(link)}>
              <Copy /> {t("copyLink")}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                const a = document.createElement("a");
                a.href = URL.createObjectURL(new Blob([JSON.stringify(contest.pack)], { type: "application/json" }));
                a.download = `${contest.title.replace(/[^\p{L}\p{N}]+/gu, "-")}.quizpack.json`;
                a.click();
              }}
            >
              <Download /> {t("downloadPack")}
            </Button>
          </div>
        </div>
        <div className="flex flex-col items-center gap-4 rounded-3xl bg-white p-6 text-foreground shadow-xl">
          <h2 className="text-xl font-black">{t("lanLink")}</h2>
          <p dir="ltr" className="rounded-xl bg-secondary px-4 py-2 text-center font-black break-all text-primary">
            {lanTeamUrl.replace(/^https?:\/\//, "") || "…"}
          </p>
          {lanTeamUrl && <QR value={lanTeamUrl} size={230} />}
          <p className="text-center text-sm text-muted-foreground">
            {t("fromHost")} → {t("doNotClose")}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 2. run on the projector ---------------- */

type RunStage = "idle" | "code" | "countdown" | "running" | "done";

function RunTab({ contest, quiz }: { contest: Contest; quiz: Quiz }) {
  const { t } = useI18n();
  const [stage, setStage] = useState<RunStage>("idle");
  const [count, setCount] = useState(3);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [showAnswers, setShowAnswers] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const schedule = useMemo(() => buildSchedule(quiz.questions, contest.pack.timing), [quiz, contest.pack.timing]);

  useEffect(() => {
    if (stage !== "running") return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [stage]);

  useEffect(() => {
    if (stage === "running" && startedAt && now - startedAt >= scheduleDuration(schedule)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- timeline finished
      setStage("done");
      sfx.fanfare();
    }
  }, [now, startedAt, stage, schedule]);

  const startCountdown = () => {
    unlockAudio();
    setStage("countdown");
    let n = 3;
    setCount(n);
    sfx.tick();
    const id = setInterval(() => {
      n -= 1;
      if (n > 0) {
        setCount(n);
        sfx.tick();
      } else {
        clearInterval(id);
        setCount(0);
        sfx.go();
        const at = Date.now();
        setStartedAt(at);
        setNow(at);
        setStage("running");
      }
    }, 1000);
  };

  const pos = startedAt ? positionAt(schedule, now - startedAt) : null;
  const q = pos ? quiz.questions[pos.index] : null;

  return (
    <div className="flex flex-1 flex-col gap-4">
      {stage !== "running" && <p className="text-center font-semibold text-white/80">{t("step2Desc")}</p>}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {stage === "idle" || stage === "done" ? (
          <Button size="lg" variant="white" onClick={() => setStage("code")}>
            <KeyRound /> {t("showCode")}
          </Button>
        ) : null}
        {stage === "code" && (
          <>
            <Button size="lg" variant="glass" onClick={() => setStage("idle")}>
              <EyeOff /> {t("hideCode")}
            </Button>
            <Button size="lg" variant="accent" onClick={startCountdown}>
              <Flag /> {t("countdown")}
            </Button>
          </>
        )}
        <label className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold">
          <Switch checked={showAnswers} onCheckedChange={setShowAnswers} />
          {showAnswers ? <Eye className="size-4" /> : <EyeOff className="size-4" />} {t("showAnswersOnScreen")}
        </label>
      </div>

      <AnimatePresence mode="wait">
        {stage === "code" && (
          <motion.div
            key="code"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-1 flex-col items-center justify-center gap-4"
          >
            <p className="text-2xl font-bold text-white/80">{t("startCode")}</p>
            <div dir="ltr" className="flex gap-3">
              {contest.startCode.split("").map((ch, i) => (
                <motion.span
                  key={i}
                  initial={{ y: -40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: i * 0.08, type: "spring" }}
                  className="grid h-28 w-20 place-items-center rounded-2xl bg-white font-mono text-7xl font-black text-primary shadow-2xl lg:h-36 lg:w-28 lg:text-8xl"
                >
                  {ch}
                </motion.span>
              ))}
            </div>
          </motion.div>
        )}

        {stage === "countdown" && (
          <motion.div key="countdown" className="flex flex-1 items-center justify-center">
            <motion.span
              key={count}
              initial={{ scale: 2.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-[12rem] leading-none font-black text-shadow"
            >
              {count}
            </motion.span>
          </motion.div>
        )}

        {stage === "running" && pos && q && (
          <motion.div key={`run-${pos.index}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-1 flex-col gap-5">
            {pos.index === 0 && pos.phase === "ready" && now - (startedAt ?? 0) < 2500 && (
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center text-6xl font-black text-accent text-shadow"
              >
                {t("go")} {t("tapStartNow")}
              </motion.div>
            )}
            <div className="flex items-center justify-between">
              <Badge variant="glass" className="px-3 py-1 text-base">
                {t("question")} {pos.index + 1} / {quiz.questions.length}
              </Badge>
              <Badge variant={pos.phase === "answer" ? "accent" : "glass"} className="px-3 py-1 text-base">
                {pos.phase === "ready" ? t("getReady") : pos.phase === "answer" ? t("timeLeft") : t("answers")}
              </Badge>
            </div>
            <div className="rounded-3xl bg-white px-6 py-5 text-center shadow-2xl">
              <h2 dir="auto" className="text-3xl leading-tight font-black text-foreground lg:text-5xl">
                {q.text}
              </h2>
            </div>
            <div className="flex items-center justify-center gap-8">
              <CountdownRing
                msLeft={pos.remainingMs}
                totalMs={pos.phase === "answer" ? q.seconds * 1000 : pos.phase === "ready" ? contest.pack.timing.readySeconds * 1000 : contest.pack.timing.revealSeconds * 1000}
                size={140}
              />
              {q.image && (
                // eslint-disable-next-line @next/next/no-img-element -- inline data URL
                <img src={q.image} alt="" className="max-h-[28vh] rounded-2xl object-contain shadow-2xl" />
              )}
            </div>
            {pos.phase !== "ready" && (
              <div className={cn("grid gap-4", q.choices.length > 2 ? "grid-cols-2" : "grid-cols-1 lg:grid-cols-2")}>
                {q.choices.map((c, i) => (
                  <AnswerTile
                    key={i}
                    index={i}
                    label={c}
                    state={pos.phase === "reveal" && showAnswers ? (i === q.correct ? "correct" : "dimmed") : "idle"}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}

        {stage === "done" && (
          <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-1 flex-col items-center justify-center gap-4">
            <Trophy className="size-24 text-amber-300" />
            <p className="text-5xl font-black text-shadow">{t("contestOver")}</p>
            <p className="text-xl font-semibold text-white/80">{t("step3Desc")}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- 3. results ---------------- */

function ResultsTab({ contest, quiz, onSave }: { contest: Contest; quiz: Quiz; onSave: (r: StoredTeamResult[]) => void }) {
  const { t } = useI18n();
  const [team, setTeam] = useState("");
  const [score, setScore] = useState("");
  const [code, setCode] = useState("");
  const [scanning, setScanning] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [showPodium, setShowPodium] = useState(false);
  const results = useMemo(() => [...contest.results].sort((a, b) => b.score - a.score), [contest.results]);
  const resultsRef = useRef(contest.results);
  useEffect(() => {
    resultsRef.current = contest.results;
  }, [contest.results]);

  const add = useCallback(
    (r: StoredTeamResult) => {
      const others = resultsRef.current.filter((x) => x.team.toLowerCase() !== r.team.toLowerCase());
      onSave([...others, r]);
      sfx.correct();
      toast.success(`${r.team}: ${r.score.toLocaleString()} ✓`);
      setTeam("");
      setScore("");
      setCode("");
      setProblem(null);
    },
    [onSave],
  );

  const onScan = useCallback(
    (text: string) => {
      const decoded = decodeResult(text);
      if (!decoded) return toast.error(t("invalidPack"));
      const v = verifyResult(quiz, contest.packId, contest.startCode, decoded);
      if (!v.codeValid) return toast.error(`${decoded.team}: ${t("invalidCode")}`);
      if (!v.ok) return toast.error(`${decoded.team}: ${t("scoreMismatch")}`);
      add({ team: v.team, score: v.claimedScore, correct: v.correct, verified: "full", at: Date.now() });
    },
    [add, contest.packId, contest.startCode, quiz, t],
  );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const s = Number(score);
    if (!team.trim() || !Number.isFinite(s)) return;
    if (verifyCode(contest.packId, contest.startCode, team, s, code)) {
      add({ team: team.trim(), score: s, correct: null, verified: "code", at: Date.now() });
    } else {
      setProblem(t("invalidCode"));
      sfx.wrong();
    }
  };

  if (showPodium) {
    return (
      <div className="flex flex-col items-center gap-6">
        <Podium entries={results.slice(0, 3).map((r) => ({ name: r.team, score: r.score }))} pts={t("pts")} />
        <Button variant="glass" onClick={() => setShowPodium(false)}>
          <ArrowLeft className="rtl:rotate-180" /> {t("results")}
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[400px_1fr]">
      <div className="flex flex-col gap-4">
        <form onSubmit={submit} className="flex flex-col gap-3 rounded-3xl bg-white p-5 text-foreground shadow-xl">
          <h2 className="text-lg font-black">{t("addResult")}</h2>
          <div className="grid gap-1.5">
            <Label htmlFor="r-team">{t("team")}</Label>
            <Input id="r-team" dir="auto" value={team} onChange={(e) => setTeam(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="r-score">{t("score")}</Label>
              <Input id="r-score" inputMode="numeric" value={score} onChange={(e) => setScore(e.target.value.replace(/[^\d]/g, ""))} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="r-code">{t("verificationCode")}</Label>
              <Input
                id="r-code"
                dir="ltr"
                className="font-mono font-black tracking-widest uppercase"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
              />
            </div>
          </div>
          {problem && (
            <div className="flex flex-col gap-2 rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700">
              <span className="flex items-center gap-2">
                <ShieldAlert className="size-4" /> {problem}
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => add({ team: team.trim(), score: Number(score), correct: null, verified: "manual", at: Date.now() })}
              >
                {t("addAnyway")}
              </Button>
            </div>
          )}
          <Button type="submit" disabled={!team.trim() || !score}>
            <CheckCircle2 /> {t("verify")}
          </Button>
        </form>
        <div className="flex flex-col gap-3 rounded-3xl bg-white/10 p-4 ring-1 ring-white/15">
          <Button variant="white" onClick={() => setScanning((s) => !s)}>
            {scanning ? <CameraOff /> : <Camera />} {scanning ? t("stopScan") : t("scanQr")}
          </Button>
          {scanning && <QRScanner onResult={onScan} />}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black">{t("results")}</h2>
          <Button variant="accent" disabled={results.length === 0} onClick={() => setShowPodium(true)}>
            <Trophy /> {t("revealWinners")}
          </Button>
        </div>
        {results.length === 0 && (
          <p className="rounded-2xl border-2 border-dashed border-white/25 p-8 text-center font-semibold text-white/70">{t("step3Desc")}</p>
        )}
        <ol className="flex flex-col gap-2">
          {results.map((r, i) => (
            <motion.li
              key={r.team}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={cn("flex items-center gap-3 rounded-2xl px-4 py-3 font-extrabold", i === 0 ? "bg-white text-primary" : "glass")}
            >
              <span className="grid size-9 place-items-center rounded-xl bg-black/10">{i + 1}</span>
              <span dir="auto" className="flex-1 truncate text-lg">
                {r.team}
              </span>
              {r.correct !== null && (
                <span className="text-sm opacity-70">
                  {r.correct}/{quiz.questions.length}
                </span>
              )}
              <Badge variant={r.verified === "manual" ? "destructive" : "success"}>
                {r.verified === "full" ? t("verifiedFull") : r.verified === "code" ? t("verified") : t("notVerified")}
              </Badge>
              <span className="text-xl tabular-nums">{r.score.toLocaleString()}</span>
              <button
                className="opacity-50 transition hover:opacity-100"
                title={t("delete2")}
                onClick={() => onSave(contest.results.filter((x) => x.team !== r.team))}
              >
                <Trash2 className="size-4" />
              </button>
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  );
}
