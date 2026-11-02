"use client";
import confetti from "canvas-confetti";

const COLORS = ["#f43f5e", "#3b82f6", "#f59e0b", "#10b981", "#ffffff", "#a855f7"];

export function celebrate() {
  const end = Date.now() + 1800;
  const frame = () => {
    confetti({ particleCount: 6, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, colors: COLORS });
    confetti({ particleCount: 6, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, colors: COLORS });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  confetti({ particleCount: 140, spread: 100, origin: { y: 0.55 }, colors: COLORS });
  frame();
}

export function burst() {
  confetti({ particleCount: 70, spread: 80, origin: { y: 0.7 }, colors: COLORS });
}
