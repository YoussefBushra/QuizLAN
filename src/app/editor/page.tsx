"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  FileUp,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { LangToggle, Logo } from "@/components/game/stage";
import { TileShape, TILE_BG } from "@/components/game/tiles";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_POINTS, DEFAULT_SECONDS, newId, normalizeQuiz } from "@/lib/engine";
import { useI18n } from "@/lib/i18n";
import type { Question, Quiz, QuizSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

const TIME_OPTIONS = [10, 15, 20, 30, 45, 60, 90, 120];

function blankQuestion(): Question {
  return { id: newId(), text: "", choices: ["", "", "", ""], correct: 0, seconds: DEFAULT_SECONDS, points: DEFAULT_POINTS };
}

function blankQuiz(): Quiz {
  return { id: "", title: "", description: "", questions: [blankQuestion()], updatedAt: 0 };
}

/** Prepare editor state for saving: drop empty trailing answers. */
function toSavable(quiz: Quiz) {
  return {
    ...quiz,
    questions: quiz.questions.map((q) => {
      const choices = [...q.choices];
      while (choices.length > 2 && !choices[choices.length - 1].trim() && q.correct < choices.length - 1) choices.pop();
      return { ...q, choices };
    }),
  };
}

function padChoices(quiz: Quiz): Quiz {
  return {
    ...quiz,
    questions: quiz.questions.map((q) => ({ ...q, choices: [...q.choices, "", "", "", ""].slice(0, 4) })),
  };
}

/** Minimal CSV parser (handles quotes, commas, semicolons and newlines inside quotes). */
function parseCsv(text: string): string[][] {
  const delim = (text.split("\n")[0].match(/;/g)?.length ?? 0) > (text.split("\n")[0].match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim()));
}

function csvToQuestions(text: string): Question[] {
  const rows = parseCsv(text.replace(/^﻿/, ""));
  const letters: Record<string, number> = { A: 0, B: 1, C: 2, D: 3, "1": 0, "2": 1, "3": 2, "4": 3, "أ": 0, "ب": 1, "ج": 2, "د": 3 };
  const out: Question[] = [];
  for (const r of rows) {
    const [text, a, b, c, d, correct, seconds] = r.map((x) => (x ?? "").trim());
    const idx = letters[(correct ?? "").toUpperCase()];
    if (!text || idx === undefined) continue; // skips the header row too
    out.push({
      id: newId(),
      text,
      choices: [a ?? "", b ?? "", c ?? "", d ?? ""],
      correct: idx,
      seconds: Number(seconds) || DEFAULT_SECONDS,
      points: DEFAULT_POINTS,
    });
  }
  return out;
}

async function resizeImage(file: File, max = 900): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.8);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function download(name: string, data: string, type = "application/json") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export default function EditorPage() {
  const { t } = useI18n();
  const [list, setList] = useState<QuizSummary[]>([]);
  const [quiz, setQuiz] = useState<Quiz>(blankQuiz);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [forbidden, setForbidden] = useState(false);
  const csvInput = useRef<HTMLInputElement>(null);
  const jsonInput = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async () => {
    const r = await fetch("/api/quizzes");
    if (r.status === 403) return setForbidden(true);
    setList(await r.json());
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data load
    void refresh();
  }, [refresh]);

  const open = async (id: string) => {
    if (dirty && !confirm("Discard unsaved changes?")) return;
    const r = await fetch(`/api/quizzes/${id}`);
    if (!r.ok) return toast.error("Could not open quiz");
    setQuiz(padChoices(await r.json()));
    setDirty(false);
  };

  const update = (fn: (q: Quiz) => Quiz) => {
    setQuiz((q) => fn(q));
    setDirty(true);
  };

  const updateQuestion = (i: number, patch: Partial<Question>) =>
    update((q) => ({ ...q, questions: q.questions.map((qq, j) => (j === i ? { ...qq, ...patch } : qq)) }));

  const save = async () => {
    setSaving(true);
    try {
      const body = toSavable(quiz);
      normalizeQuiz(body); // validate locally for friendly errors
      const r = await fetch(quiz.id ? `/api/quizzes/${quiz.id}` : "/api/quizzes", {
        method: quiz.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      setQuiz(padChoices(data));
      setDirty(false);
      toast.success(t("saved"));
      void refresh();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!quiz.id || !confirm(t("confirmDelete"))) return;
    await fetch(`/api/quizzes/${quiz.id}`, { method: "DELETE" });
    setQuiz(blankQuiz());
    setDirty(false);
    void refresh();
  };

  const move = (i: number, dir: -1 | 1) =>
    update((q) => {
      const qs = [...q.questions];
      const j = i + dir;
      if (j < 0 || j >= qs.length) return q;
      [qs[i], qs[j]] = [qs[j], qs[i]];
      return { ...q, questions: qs };
    });

  if (forbidden) {
    return (
      <div className="stage grid min-h-dvh place-items-center p-6 text-center text-xl font-bold">{t("hostLocalOnly")}</div>
    );
  }

  return (
    <div className="min-h-dvh bg-muted/60">
      <header className="stage sticky top-0 z-20 flex items-center justify-between gap-3 px-4 py-3 shadow-lg sm:px-6">
        <Logo />
        <div className="flex items-center gap-2">
          {dirty && <Badge variant="accent">●</Badge>}
          <Button variant="accent" onClick={save} disabled={saving}>
            {saving ? <Loader2 className="animate-spin" /> : <Save />} {t("save")}
          </Button>
          <LangToggle />
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 p-4 sm:p-6 lg:grid-cols-[280px_1fr]">
        <aside className="flex flex-col gap-3">
          <Button
            size="lg"
            onClick={() => {
              if (dirty && !confirm("Discard unsaved changes?")) return;
              setQuiz(blankQuiz());
              setDirty(false);
            }}
          >
            <Plus /> {t("newQuiz")}
          </Button>
          <div className="flex flex-col gap-2">
            {list.map((q) => (
              <button
                key={q.id}
                onClick={() => open(q.id)}
                className={cn(
                  "rounded-xl border bg-white p-3 text-start shadow-xs transition hover:border-primary",
                  q.id === quiz.id && "border-primary ring-2 ring-primary/30",
                )}
              >
                <div dir="auto" className="truncate font-extrabold">
                  {q.title}
                </div>
                <div className="text-xs text-muted-foreground">
                  {q.questionCount} {t("questions")}
                </div>
              </button>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" onClick={() => csvInput.current?.click()}>
              <FileSpreadsheet /> {t("importCsv")}
            </Button>
            <Button variant="outline" size="sm" onClick={() => jsonInput.current?.click()}>
              <FileUp /> {t("importJson")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="col-span-2"
              onClick={() => download(`${quiz.title || "quiz"}.json`, JSON.stringify(toSavable(quiz), null, 2))}
            >
              <Download /> {t("exportJson")}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">{t("csvHelp")}</p>
          <input
            ref={csvInput}
            type="file"
            accept=".csv,text/csv"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              const qs = csvToQuestions(await f.text());
              if (!qs.length) return toast.error("No questions found in that file");
              update((q) => ({
                ...q,
                title: q.title || f.name.replace(/\.csv$/i, ""),
                questions: [...q.questions.filter((x) => x.text.trim()), ...qs],
              }));
              toast.success(`+${qs.length} ${t("questions")}`);
            }}
          />
          <input
            ref={jsonInput}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              try {
                const parsed = normalizeQuiz(JSON.parse(await f.text()));
                setQuiz(padChoices({ ...parsed, id: "" }));
                setDirty(true);
              } catch (err) {
                toast.error((err as Error).message);
              }
            }}
          />
        </aside>

        <section className="flex flex-col gap-4">
          <Card>
            <CardContent className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="title">{t("title")}</Label>
                <Input
                  id="title"
                  dir="auto"
                  value={quiz.title}
                  onChange={(e) => update((q) => ({ ...q, title: e.target.value }))}
                  className="h-12 text-xl font-extrabold"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="desc">{t("description")}</Label>
                <Input
                  id="desc"
                  dir="auto"
                  value={quiz.description ?? ""}
                  onChange={(e) => update((q) => ({ ...q, description: e.target.value }))}
                />
              </div>
            </CardContent>
          </Card>

          {quiz.questions.map((q, i) => (
            <motion.div key={q.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <QuestionEditor
                index={i}
                q={q}
                count={quiz.questions.length}
                onChange={(patch) => updateQuestion(i, patch)}
                onMove={(d) => move(i, d)}
                onDuplicate={() =>
                  update((qz) => {
                    const qs = [...qz.questions];
                    qs.splice(i + 1, 0, { ...q, id: newId() });
                    return { ...qz, questions: qs };
                  })
                }
                onDelete={() => update((qz) => ({ ...qz, questions: qz.questions.filter((_, j) => j !== i) }))}
              />
            </motion.div>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="outline"
              size="lg"
              onClick={() => update((q) => ({ ...q, questions: [...q.questions, blankQuestion()] }))}
            >
              <Plus /> {t("addQuestion")}
            </Button>
            <div className="flex gap-2">
              {quiz.id && (
                <Button variant="ghost" className="text-destructive" onClick={remove}>
                  <Trash2 /> {t("delete")}
                </Button>
              )}
              <Button size="lg" onClick={save} disabled={saving}>
                <Save /> {t("save")}
              </Button>
            </div>
          </div>
          <div className="flex gap-3 pb-10 text-sm font-bold">
            <Link href="/host" className="text-primary hover:underline">
              → {t("homeHostTitle")}
            </Link>
            <Link href="/host/offline" className="text-primary hover:underline">
              → {t("homeOfflineTitle")}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

function QuestionEditor({
  index,
  q,
  count,
  onChange,
  onMove,
  onDuplicate,
  onDelete,
}: {
  index: number;
  q: Question;
  count: number;
  onChange: (patch: Partial<Question>) => void;
  onMove: (dir: -1 | 1) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const { t } = useI18n();
  const imgInput = useRef<HTMLInputElement>(null);
  return (
    <Card className="gap-4 overflow-hidden py-0">
      <div className="flex items-center justify-between border-b bg-secondary/60 px-4 py-2">
        <span className="font-black text-secondary-foreground">
          {t("question")} {index + 1}
        </span>
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" disabled={index === 0} onClick={() => onMove(-1)}>
            <ArrowUp />
          </Button>
          <Button size="icon" variant="ghost" disabled={index === count - 1} onClick={() => onMove(1)}>
            <ArrowDown />
          </Button>
          <Button size="icon" variant="ghost" title={t("duplicate")} onClick={onDuplicate}>
            <Copy />
          </Button>
          <Button size="icon" variant="ghost" title={t("delete")} className="text-destructive" disabled={count === 1} onClick={onDelete}>
            <Trash2 />
          </Button>
        </div>
      </div>
      <CardContent className="grid gap-4 pb-5">
        <div className="grid gap-4 md:grid-cols-[1fr_auto]">
          <Textarea
            dir="auto"
            placeholder={t("questionText")}
            value={q.text}
            onChange={(e) => onChange({ text: e.target.value })}
            className="min-h-20 text-lg font-bold"
          />
          <div className="flex flex-col items-center justify-center gap-2">
            {q.image ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element -- inline data URL */}
                <img src={q.image} alt="" className="h-24 w-36 rounded-lg object-cover" />
                <button
                  className="absolute -top-2 -end-2 grid size-6 place-items-center rounded-full bg-destructive text-white"
                  title={t("removeImage")}
                  onClick={() => onChange({ image: undefined })}
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <Button variant="outline" className="h-24 w-36 flex-col" onClick={() => imgInput.current?.click()}>
                <ImagePlus className="size-6" /> {t("image")}
              </Button>
            )}
            <input
              ref={imgInput}
              type="file"
              accept="image/*"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) onChange({ image: await resizeImage(f) });
              }}
            />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {q.choices.map((c, ci) => (
            <div key={ci} className="flex items-center gap-2">
              <button
                type="button"
                title={t("correctAnswer")}
                onClick={() => onChange({ correct: ci })}
                className={cn(
                  "grid size-11 shrink-0 place-items-center rounded-xl text-white transition",
                  TILE_BG[ci],
                  q.correct === ci ? "ring-4 ring-emerald-400 ring-offset-2" : "opacity-80 hover:opacity-100",
                )}
              >
                {q.correct === ci ? <Check className="size-6 stroke-[4]" /> : <TileShape index={ci} className="size-5" />}
              </button>
              <Input
                dir="auto"
                placeholder={`${t("answer")} ${"ABCD"[ci]}${ci >= 2 ? " (optional)" : ""}`}
                value={c}
                onChange={(e) => {
                  const choices = [...q.choices];
                  choices[ci] = e.target.value;
                  onChange({ choices });
                }}
                className={cn("h-11 font-semibold", q.correct === ci && "border-emerald-400")}
              />
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex items-center gap-2">
            <Label>{t("seconds")}</Label>
            <div className="flex flex-wrap gap-1">
              {TIME_OPTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onChange({ seconds: s })}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-sm font-bold tabular-nums transition",
                    q.seconds === s ? "bg-primary text-primary-foreground" : "bg-secondary hover:bg-secondary/70",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <Switch
              checked={q.points >= DEFAULT_POINTS * 2}
              onCheckedChange={(v) => onChange({ points: v ? DEFAULT_POINTS * 2 : DEFAULT_POINTS })}
            />
            <Zap className="size-4 text-amber-500" /> {t("doublePoints")}
          </label>
        </div>
      </CardContent>
    </Card>
  );
}
