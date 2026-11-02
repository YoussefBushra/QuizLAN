"use client";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Crown } from "lucide-react";
import { celebrate } from "@/lib/confetti";
import { sfx } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface PodiumEntry {
  name: string;
  score: number;
  sub?: string;
}

const PLACES = [
  { order: "order-2", height: "h-64", color: "from-amber-300 to-amber-500 text-amber-950", delay: 2.2, label: "1" },
  { order: "order-1", height: "h-48", color: "from-slate-100 to-slate-300 text-slate-800", delay: 1.2, label: "2" },
  { order: "order-3", height: "h-36", color: "from-orange-300 to-orange-500 text-orange-950", delay: 0.4, label: "3" },
];

/** Animated top-3 podium. Third place appears first, the winner last with confetti. */
export function Podium({ entries, pts = "pts" }: { entries: PodiumEntry[]; pts?: string }) {
  useEffect(() => {
    const id = setTimeout(() => {
      sfx.fanfare();
      celebrate();
    }, 2300);
    return () => clearTimeout(id);
  }, []);

  return (
    <div dir="ltr" className="flex items-end justify-center gap-4 pt-10">
      {PLACES.map((p, i) => {
        const e = entries[i];
        if (!e) return <div key={i} className={cn("w-40 lg:w-56", p.order)} />;
        return (
          <motion.div
            key={i}
            className={cn("flex w-40 flex-col items-center gap-3 lg:w-56", p.order)}
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: p.delay, type: "spring", stiffness: 140, damping: 16 }}
          >
            {i === 0 && (
              <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: p.delay + 0.4 }}>
                <Crown className="size-14 fill-amber-300 text-amber-300 drop-shadow-lg" />
              </motion.div>
            )}
            <div dir="auto" className="max-w-full truncate text-center text-2xl font-black text-shadow lg:text-3xl">
              {e.name}
            </div>
            {e.sub && <div className="-mt-2 text-sm font-bold opacity-70">{e.sub}</div>}
            <div className="text-lg font-extrabold tabular-nums opacity-90">
              {e.score.toLocaleString()} {pts}
            </div>
            <div
              className={cn(
                "grid w-full place-items-start justify-center rounded-t-2xl bg-gradient-to-b pt-4 text-6xl font-black shadow-2xl",
                p.height,
                p.color,
              )}
            >
              {p.label}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
