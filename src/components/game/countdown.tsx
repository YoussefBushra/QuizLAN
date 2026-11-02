"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/** Milliseconds left until `endsAt` (in the server's clock, corrected by `offsetMs`). */
export function useMsLeft(endsAt: number | null, offsetMs = 0) {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (!endsAt) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset when no timer is running
      setLeft(0);
      return;
    }
    const tick = () => setLeft(Math.max(0, endsAt - (Date.now() + offsetMs)));
    tick();
    const id = setInterval(tick, 100);
    return () => clearInterval(id);
  }, [endsAt, offsetMs]);
  return left;
}

/** Call `fn` once each time the whole-second value changes (for tick sounds). */
export function useSecondTick(msLeft: number, fn: (secondsLeft: number) => void) {
  const last = useRef<number | null>(null);
  const cb = useRef(fn);
  useEffect(() => {
    cb.current = fn;
  });
  useEffect(() => {
    const s = Math.ceil(msLeft / 1000);
    if (last.current !== null && s !== last.current && s > 0) cb.current(s);
    last.current = s;
  }, [msLeft]);
}

interface RingProps {
  msLeft: number;
  totalMs: number;
  size?: number;
  className?: string;
}

export function CountdownRing({ msLeft, totalMs, size = 120, className }: RingProps) {
  const r = 44;
  const c = 2 * Math.PI * r;
  const frac = totalMs > 0 ? Math.min(1, msLeft / totalMs) : 0;
  const seconds = Math.ceil(msLeft / 1000);
  const urgent = seconds <= 5 && msLeft > 0;
  return (
    <div className={cn("relative grid place-items-center", className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
        <circle cx="50" cy="50" r={r} fill="oklch(0.25 0.1 292 / 0.55)" stroke="oklch(1 0 0 / 0.15)" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={urgent ? "oklch(0.7 0.22 25)" : "oklch(0.86 0.15 85)"}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - frac)}
          style={{ transition: "stroke-dashoffset 0.1s linear" }}
        />
      </svg>
      <motion.span
        key={seconds}
        initial={{ scale: urgent ? 1.5 : 1.15, opacity: 0.6 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative font-black tabular-nums text-white text-shadow"
        style={{ fontSize: size * 0.36 }}
      >
        {seconds}
      </motion.span>
    </div>
  );
}

/** Thin progress bar version for phones. */
export function TimeBar({ msLeft, totalMs }: { msLeft: number; totalMs: number }) {
  const frac = totalMs > 0 ? Math.min(1, msLeft / totalMs) : 0;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
      <div
        className={cn("h-full rounded-full transition-[width] duration-100 ease-linear", frac < 0.25 ? "bg-red-400" : "bg-accent")}
        style={{ width: `${frac * 100}%` }}
      />
    </div>
  );
}
