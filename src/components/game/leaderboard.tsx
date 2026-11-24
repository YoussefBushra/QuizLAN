"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUp, Crown, Users } from "lucide-react";
import type { RankedEntry, TeamEntry } from "@/lib/protocol";
import { sfx } from "@/lib/sound";
import { cn } from "@/lib/utils";

const MEDAL = ["bg-amber-400 text-amber-950", "bg-slate-200 text-slate-800", "bg-orange-400 text-orange-950"];

/** How long the old standings stay on screen before the new points are added. */
const HOLD_MS = 1100;
/** How long the points take to count up while rows slide into their new places. */
const COUNT_MS = 1200;

interface Row {
  key: string;
  name: string;
  sub?: string;
  before: number;
  after: number;
  members?: number;
}

function ranked(rows: Row[], field: "before" | "after") {
  const sorted = [...rows].sort((a, b) => b[field] - a[field] || a.name.localeCompare(b.name));
  const rank = new Map<string, number>();
  sorted.forEach((r, i) => {
    const prev = sorted[i - 1];
    rank.set(r.key, prev && prev[field] === r[field] ? rank.get(prev.key)! : i + 1);
  });
  return { sorted, rank };
}

/** A number that counts smoothly from its previous value to the new one. */
function CountUp({ value, duration }: { value: number; duration: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const controls = animate(from.current, value, {
      duration: duration / 1000,
      ease: "easeOut",
      onUpdate: (v) => setShown(Math.round(v)),
    });
    from.current = value;
    return () => controls.stop();
  }, [value, duration]);
  return <>{shown.toLocaleString()}</>;
}

/**
 * Standings that first show the order *before* the last question, then add the new points
 * and let players slide past each other into their new places (like a TV quiz show).
 */
function AnimatedBoard({
  rows,
  limit,
  pts,
  highlightFirst,
  animateChanges,
  icon,
}: {
  rows: Row[];
  limit: number;
  pts: string;
  highlightFirst: boolean;
  animateChanges: boolean;
  icon?: "team";
}) {
  const reduceMotion = useReducedMotion();
  const changes = rows.some((r) => r.before !== r.after);
  const shouldAnimate = animateChanges && changes && !reduceMotion;
  const [phase, setPhase] = useState<"before" | "after">(shouldAnimate ? "before" : "after");

  useEffect(() => {
    if (!shouldAnimate) return;
    const id = setTimeout(() => {
      setPhase("after");
      sfx.pop();
    }, HOLD_MS);
    return () => clearTimeout(id);
  }, [shouldAnimate]);

  const before = useMemo(() => ranked(rows, "before"), [rows]);
  const after = useMemo(() => ranked(rows, "after"), [rows]);
  const current = phase === "before" ? before : after;
  const shown = current.sorted.slice(0, limit);

  return (
    <ol className="mx-auto flex w-full max-w-3xl flex-col gap-3">
      <AnimatePresence mode="popLayout" initial={false}>
        {shown.map((r, i) => {
          const rank = current.rank.get(r.key)!;
          const moved = phase === "after" && shouldAnimate ? before.rank.get(r.key)! - rank : 0;
          const gained = r.after - r.before;
          const isTop = i === 0 && highlightFirst;
          return (
            <motion.li
              key={r.key}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1, zIndex: moved > 0 ? 2 : 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{
                layout: { type: "spring", stiffness: 140, damping: 20, mass: 1 },
                opacity: { duration: 0.25 },
              }}
              className={cn(
                "relative flex items-center gap-4 rounded-2xl px-5 py-3 text-xl font-extrabold transition-colors duration-500",
                isTop ? "bg-white text-primary shadow-xl" : "glass",
                moved > 0 && !isTop && "ring-2 ring-emerald-400/70",
              )}
            >
              <span
                className={cn(
                  "grid size-10 shrink-0 place-items-center rounded-xl text-lg font-black transition-colors duration-500",
                  MEDAL[rank - 1] ?? "bg-white/15",
                )}
              >
                {rank === 1 && icon !== "team" ? <Crown className="size-5" /> : rank}
              </span>
              <span dir="auto" className="flex-1 truncate">
                {r.name}
                {r.sub && <span className="ms-2 text-sm font-bold opacity-60">· {r.sub}</span>}
              </span>
              {r.members !== undefined && (
                <span className="flex items-center gap-1 text-sm opacity-70">
                  <Users className="size-4" /> {r.members}
                </span>
              )}
              <AnimatePresence>
                {phase === "after" && moved !== 0 && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ delay: 0.3 }}>
                    {moved > 0 ? <ArrowUp className="size-5 text-emerald-400" /> : <ArrowDown className="size-5 text-red-400" />}
                  </motion.span>
                )}
              </AnimatePresence>
              <AnimatePresence>
                {phase === "after" && gained > 0 && (
                  <motion.span
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-lg bg-emerald-500/20 px-2 py-0.5 text-sm text-emerald-400 tabular-nums max-sm:hidden"
                  >
                    +{gained.toLocaleString()}
                  </motion.span>
                )}
              </AnimatePresence>
              <span className="tabular-nums">
                <CountUp value={phase === "before" ? r.before : r.after} duration={shouldAnimate ? COUNT_MS : 0} />{" "}
                <span className="text-sm opacity-60">{pts}</span>
              </span>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ol>
  );
}

export function Leaderboard({
  entries,
  limit = 8,
  pts = "pts",
  highlightFirst = true,
  animateChanges = true,
}: {
  entries: RankedEntry[];
  limit?: number;
  pts?: string;
  highlightFirst?: boolean;
  /** Show the old order first, then reorder with the new points. */
  animateChanges?: boolean;
}) {
  const rows = useMemo<Row[]>(
    () => entries.map((e) => ({ key: e.id, name: e.name, sub: e.team, before: e.score - e.lastPoints, after: e.score })),
    [entries],
  );
  return <AnimatedBoard rows={rows} limit={limit} pts={pts} highlightFirst={highlightFirst} animateChanges={animateChanges} />;
}

export function TeamBoard({ teams, pts = "pts", animateChanges = true }: { teams: TeamEntry[]; pts?: string; animateChanges?: boolean }) {
  const rows = useMemo<Row[]>(
    () => teams.map((t) => ({ key: t.team, name: t.team, before: t.prevScore, after: t.score, members: t.members })),
    [teams],
  );
  return <AnimatedBoard rows={rows} limit={12} pts={pts} highlightFirst animateChanges={animateChanges} icon="team" />;
}
