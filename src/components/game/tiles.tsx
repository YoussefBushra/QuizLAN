"use client";
import { motion } from "framer-motion";
import { Check, Circle, Diamond, Square, Triangle, X } from "lucide-react";
import { cn } from "@/lib/utils";

export const TILE_SHAPES = [Triangle, Diamond, Circle, Square] as const;
export const TILE_BG = ["bg-tile-0", "bg-tile-1", "bg-tile-2", "bg-tile-3"] as const;
export const TILE_SHADOW = [
  "shadow-[0_6px_0_0_oklch(0.47_0.2_22)]",
  "shadow-[0_6px_0_0_oklch(0.42_0.17_255)]",
  "shadow-[0_6px_0_0_oklch(0.62_0.15_70)]",
  "shadow-[0_6px_0_0_oklch(0.47_0.15_150)]",
] as const;

export function TileShape({ index, className }: { index: number; className?: string }) {
  const Shape = TILE_SHAPES[index % 4];
  return <Shape className={cn("fill-current stroke-[2.5]", index === 1 && "rotate-0", className)} />;
}

export type TileState = "idle" | "selected" | "correct" | "wrong" | "dimmed";

interface AnswerTileProps {
  index: number;
  label?: string;
  state?: TileState;
  count?: number | null;
  size?: "screen" | "phone";
  onClick?: () => void;
  disabled?: boolean;
}

/** One big coloured answer tile, used on the projector (display) and on phones (button). */
export function AnswerTile({ index, label, state = "idle", count, size = "screen", onClick, disabled }: AnswerTileProps) {
  const interactive = !!onClick;
  const Comp = interactive ? motion.button : motion.div;
  return (
    <Comp
      type={interactive ? "button" : undefined}
      onClick={onClick}
      disabled={disabled}
      initial={{ opacity: 0, scale: 0.85, y: 20 }}
      animate={{
        opacity: state === "dimmed" || state === "wrong" ? 0.35 : 1,
        scale: state === "correct" || state === "selected" ? 1.03 : 1,
        y: 0,
      }}
      whileTap={interactive && !disabled ? { scale: 0.94, y: 4 } : undefined}
      transition={{ type: "spring", stiffness: 380, damping: 24, delay: state === "idle" ? index * 0.06 : 0 }}
      className={cn(
        "relative flex w-full items-center gap-4 rounded-2xl text-start text-white select-none",
        TILE_BG[index % 4],
        TILE_SHADOW[index % 4],
        size === "screen" ? "min-h-24 px-6 py-5 text-2xl font-extrabold lg:min-h-28 lg:text-3xl" : "min-h-0 justify-center p-4",
        interactive && !disabled && "cursor-pointer hover:brightness-110",
        state === "selected" && "ring-4 ring-white",
        state === "correct" && "ring-4 ring-white",
      )}
    >
      <TileShape
        index={index}
        className={cn("shrink-0 drop-shadow", size === "screen" ? "size-10 lg:size-12" : "size-16 sm:size-20")}
      />
      {label !== undefined && (
        <span dir="auto" className="flex-1 leading-tight text-shadow">
          {label}
        </span>
      )}
      {count !== undefined && count !== null && (
        <span className="rounded-xl bg-black/20 px-3 py-1 text-xl font-black tabular-nums">{count}</span>
      )}
      {state === "correct" && <Check className="size-10 shrink-0 stroke-[4]" />}
      {state === "wrong" && <X className="size-10 shrink-0 stroke-[4]" />}
    </Comp>
  );
}

/** Bar chart of how many picked each answer (shown on the projector after the reveal). */
export function AnswerBars({ distribution, correct }: { distribution: number[]; correct: number | null }) {
  const max = Math.max(1, ...distribution);
  return (
    <div className="flex h-56 items-end justify-center gap-6">
      {distribution.map((n, i) => (
        <div key={i} className="flex w-24 flex-col items-center gap-2">
          <span className="text-3xl font-black tabular-nums text-shadow">{n}</span>
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: `${Math.max(6, (n / max) * 150)}px` }}
            transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.1 * i }}
            className={cn("w-full rounded-t-xl", TILE_BG[i], correct !== null && correct !== i && "opacity-40")}
          />
          <div className={cn("flex w-full items-center justify-center gap-1 rounded-b-xl py-2", TILE_BG[i])}>
            <TileShape index={i} className="size-6" />
            {correct === i && <Check className="size-6 stroke-[4]" />}
          </div>
        </div>
      ))}
    </div>
  );
}
