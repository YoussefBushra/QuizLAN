"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, Crown, Users } from "lucide-react";
import type { RankedEntry, TeamEntry } from "@/lib/protocol";
import { cn } from "@/lib/utils";

const MEDAL = ["bg-amber-400 text-amber-950", "bg-slate-200 text-slate-800", "bg-orange-400 text-orange-950"];

export function Leaderboard({
  entries,
  limit = 8,
  pts = "pts",
  highlightFirst = true,
}: {
  entries: RankedEntry[];
  limit?: number;
  pts?: string;
  highlightFirst?: boolean;
}) {
  const shown = entries.slice(0, limit);
  return (
    <ol className="mx-auto flex w-full max-w-3xl flex-col gap-3">
      <AnimatePresence initial>
        {shown.map((e, i) => {
          const moved = e.prevRank !== null ? e.prevRank - e.rank : 0;
          return (
            <motion.li
              key={e.id}
              layout
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 26, delay: i * 0.05 }}
              className={cn(
                "flex items-center gap-4 rounded-2xl px-5 py-3 text-xl font-extrabold",
                i === 0 && highlightFirst ? "bg-white text-primary shadow-xl" : "glass",
              )}
            >
              <span
                className={cn(
                  "grid size-10 shrink-0 place-items-center rounded-xl text-lg font-black",
                  MEDAL[e.rank - 1] ?? "bg-white/15",
                )}
              >
                {e.rank === 1 ? <Crown className="size-5" /> : e.rank}
              </span>
              <span dir="auto" className="flex-1 truncate">
                {e.name}
                {e.team && <span className="ms-2 text-sm font-bold opacity-60">· {e.team}</span>}
              </span>
              {moved > 0 && <ArrowUp className="size-5 text-emerald-400" />}
              {moved < 0 && <ArrowDown className="size-5 text-red-400" />}
              {e.lastPoints > 0 && (
                <span className="rounded-lg bg-emerald-500/20 px-2 py-0.5 text-sm text-emerald-300 tabular-nums max-sm:hidden">
                  +{e.lastPoints}
                </span>
              )}
              <span className="tabular-nums">
                {e.score.toLocaleString()} <span className="text-sm opacity-60">{pts}</span>
              </span>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ol>
  );
}

export function TeamBoard({ teams, pts = "pts" }: { teams: TeamEntry[]; pts?: string }) {
  return (
    <ol className="mx-auto flex w-full max-w-3xl flex-col gap-3">
      {teams.map((t, i) => (
        <motion.li
          key={t.team}
          layout
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
          className={cn("flex items-center gap-4 rounded-2xl px-5 py-3 text-xl font-extrabold", i === 0 ? "bg-white text-primary" : "glass")}
        >
          <span className={cn("grid size-10 place-items-center rounded-xl", MEDAL[t.rank - 1] ?? "bg-white/15")}>{t.rank}</span>
          <span dir="auto" className="flex-1 truncate">
            {t.team}
          </span>
          <span className="flex items-center gap-1 text-sm opacity-70">
            <Users className="size-4" /> {t.members}
          </span>
          <span className="tabular-nums">
            {t.score.toLocaleString()} <span className="text-sm opacity-60">{pts}</span>
          </span>
        </motion.li>
      ))}
    </ol>
  );
}
