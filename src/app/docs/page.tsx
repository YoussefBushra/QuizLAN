"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Lightbulb,
  LifeBuoy,
  PencilRuler,
  Play,
  Printer,
  Smartphone,
  Wifi,
  WifiOff,
} from "lucide-react";
import { LangToggle, Logo } from "@/components/game/stage";
import { Downloads } from "@/components/site/downloads";
import { Button } from "@/components/ui/button";
import { DOCS, DOCS_INTRO, DOCS_TITLE, type DocSection, type DocStep, type L } from "@/content/docs";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const isStatic = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

const ICONS = {
  download: Download,
  wifi: Wifi,
  play: Play,
  offline: WifiOff,
  phone: Smartphone,
  edit: PencilRuler,
  help: LifeBuoy,
  check: CheckCircle2,
} as const;

const TILE = ["bg-tile-1", "bg-tile-3", "bg-tile-0", "bg-tile-2"];

export default function DocsPage() {
  const { lang } = useI18n();
  const tr = (x: L) => x[lang];
  return (
    <div className="min-h-dvh bg-muted/50 print:bg-white">
      <header className="stage sticky top-0 z-20 shadow-lg print:static print:shadow-none">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Logo />
          <div className="flex items-center gap-2 print:hidden">
            <Button size="sm" variant="glass" onClick={() => window.print()}>
              <Printer /> <span className="max-sm:hidden">{lang === "ar" ? "طباعة" : "Print"}</span>
            </Button>
            <LangToggle />
          </div>
        </div>
      </header>

      <section className="stage px-4 pt-10 pb-16 text-center print:bg-none print:pb-4 print:text-foreground">
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-4xl font-black text-shadow sm:text-5xl print:text-shadow-none">
          {tr(DOCS_TITLE)}
        </motion.h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg font-semibold text-white/80 print:text-foreground">{tr(DOCS_INTRO)}</p>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[240px_1fr]">
        <nav className="print:hidden lg:sticky lg:top-24 lg:self-start">
          <ol className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
            {DOCS.map((s) => (
              <li key={s.id} className="shrink-0">
                <a href={`#${s.id}`} className="block rounded-xl px-3 py-2 text-sm font-bold text-muted-foreground transition hover:bg-white hover:text-primary">
                  {tr(s.title)}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <main className="flex min-w-0 flex-col gap-6">
          {DOCS.map((s, i) => (
            <Section key={s.id} section={s} index={i} />
          ))}
          <p className="pb-10 text-center text-sm font-semibold text-muted-foreground print:hidden">
            <Link href="/" className="text-primary hover:underline">
              ← {lang === "ar" ? "الرئيسية" : "Home"}
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
}

function Section({ section: s, index }: { section: DocSection; index: number }) {
  const { lang } = useI18n();
  const tr = (x: L) => x[lang];
  const Icon = ICONS[s.icon];
  return (
    <section id={s.id} className="scroll-mt-24 rounded-3xl border bg-white p-6 shadow-sm break-inside-avoid sm:p-8">
      <div className="mb-4 flex items-center gap-3">
        <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl text-white", TILE[index % TILE.length])}>
          <Icon className="size-6" />
        </span>
        <h2 className="text-2xl font-black">{tr(s.title)}</h2>
      </div>
      {s.intro && <p className="mb-4 font-medium text-muted-foreground">{tr(s.intro)}</p>}
      {s.id === "install" && isStatic && (
        <div className="stage mb-6 rounded-3xl p-5 print:hidden">
          <Downloads showTeam={false} />
        </div>
      )}
      {s.steps && <Steps steps={s.steps} />}
      {s.groups && (
        <div className={cn("grid gap-5", s.groups.length > 1 && "md:grid-cols-2")}>
          {s.groups.map((g) => (
            <div key={g.title.en} className="rounded-2xl bg-secondary/50 p-5">
              <h3 className="mb-3 text-lg font-extrabold text-secondary-foreground">{tr(g.title)}</h3>
              <Steps steps={g.steps} />
            </div>
          ))}
        </div>
      )}
      {s.tip && (
        <p className="mt-5 flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-900">
          <Lightbulb className="size-5 shrink-0" /> {tr(s.tip)}
        </p>
      )}
      {s.warning && (
        <p className="mt-5 flex gap-3 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-800">
          <AlertTriangle className="size-5 shrink-0" /> {tr(s.warning)}
        </p>
      )}
    </section>
  );
}

function Steps({ steps }: { steps: DocStep[] }) {
  const { lang } = useI18n();
  return (
    <ol className="flex flex-col gap-3">
      {steps.map((st, i) => (
        <li key={i} className="flex gap-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-black text-primary-foreground">
            {i + 1}
          </span>
          <div className="flex flex-col gap-1 pt-0.5">
            <span className="font-semibold leading-relaxed">{st.text[lang]}</span>
            {st.note && <span className="text-sm text-muted-foreground">{st.note[lang]}</span>}
          </div>
        </li>
      ))}
    </ol>
  );
}
