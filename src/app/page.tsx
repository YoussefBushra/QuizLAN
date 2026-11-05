"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpen, MonitorPlay, PencilRuler, Smartphone, WifiOff, Users } from "lucide-react";
import { Landing } from "@/components/site/landing";
import { Stage } from "@/components/game/stage";
import { TileShape } from "@/components/game/tiles";
import { useI18n, type MessageKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const isStatic = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

const CARDS: { href: string; icon: typeof MonitorPlay; title: MessageKey; desc: MessageKey; tile: number; hostOnly?: boolean }[] = [
  { href: "/host", icon: MonitorPlay, title: "homeHostTitle", desc: "homeHostDesc", tile: 1, hostOnly: true },
  { href: "/play", icon: Smartphone, title: "homePlayTitle", desc: "homePlayDesc", tile: 3, hostOnly: true },
  { href: "/editor", icon: PencilRuler, title: "homeEditorTitle", desc: "homeEditorDesc", tile: 2, hostOnly: true },
  { href: "/host/offline", icon: WifiOff, title: "homeOfflineTitle", desc: "homeOfflineDesc", tile: 0, hostOnly: true },
  { href: "/team", icon: Users, title: "homeTeamTitle", desc: "homeTeamDesc", tile: 1 },
  { href: "/docs", icon: BookOpen, title: "homeGuideTitle", desc: "homeGuideDesc", tile: 3 },
];

const TILE_BG = ["bg-tile-0", "bg-tile-1", "bg-tile-2", "bg-tile-3"];

export default function Home() {
  // The public website (Vercel / GitHub Pages) shows the landing + download page instead of the host tools.
  if (isStatic) return <Landing />;
  return <HostHome />;
}

function HostHome() {
  const { t } = useI18n();
  const cards = CARDS;
  return (
    <Stage className="items-center px-4 pb-16">
      <section className="flex flex-col items-center gap-5 pt-10 pb-12 text-center sm:pt-16">
        <div className="flex gap-2" dir="ltr">
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              initial={{ y: -30, opacity: 0, rotate: -20 }}
              animate={{ y: 0, opacity: 1, rotate: 0 }}
              transition={{ delay: i * 0.08, type: "spring", stiffness: 300, damping: 15 }}
              className={cn("grid size-14 place-items-center rounded-2xl text-white shadow-lg sm:size-16", TILE_BG[i])}
            >
              <TileShape index={i} className="size-7 sm:size-8" />
            </motion.div>
          ))}
        </div>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-black tracking-tight text-shadow sm:text-7xl"
        >
          {t("appName")}
        </motion.h1>
        <p className="max-w-xl text-lg font-semibold text-white/80 sm:text-xl">{t("tagline")}</p>
      </section>

      <div className="grid w-full max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c, i) => (
          <motion.div
            key={c.href}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.06 }}
          >
            <Link
              href={c.href}
              className="group flex h-full flex-col gap-3 rounded-3xl bg-white p-6 text-foreground shadow-xl transition hover:-translate-y-1 hover:shadow-2xl"
            >
              <span className={cn("grid size-12 place-items-center rounded-2xl text-white", TILE_BG[c.tile])}>
                <c.icon className="size-6" />
              </span>
              <span className="text-xl font-black">{t(c.title)}</span>
              <span className="text-sm font-medium text-muted-foreground">{t(c.desc)}</span>
            </Link>
          </motion.div>
        ))}
      </div>
      <p className="mt-8 text-sm font-semibold text-white/60">{t("hostOnlyNote")}</p>
    </Stage>
  );
}
