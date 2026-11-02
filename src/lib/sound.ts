"use client";
/**
 * Game sounds synthesised with the Web Audio API, so no audio files need to be
 * bundled or downloaded. Call `unlockAudio()` from a click handler first (browsers
 * only allow sound after a user gesture).
 */

let ctx: AudioContext | null = null;
let muted = false;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

export function unlockAudio() {
  const a = audio();
  if (a && a.state === "suspended") void a.resume();
}

export function setMuted(m: boolean) {
  muted = m;
}

export function isMuted() {
  return muted;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", gain = 0.18) {
  const a = audio();
  if (!a || muted) return;
  const t0 = a.currentTime + start;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  tick: () => tone(880, 0, 0.08, "square", 0.05),
  tock: () => tone(660, 0, 0.08, "square", 0.05),
  lastTicks: () => tone(1200, 0, 0.12, "square", 0.08),
  pop: () => tone(520, 0, 0.12, "triangle", 0.2),
  join: () => {
    tone(660, 0, 0.1, "triangle");
    tone(990, 0.08, 0.14, "triangle");
  },
  correct: () => {
    tone(523, 0, 0.14, "triangle");
    tone(659, 0.1, 0.14, "triangle");
    tone(784, 0.2, 0.3, "triangle");
  },
  wrong: () => {
    tone(300, 0, 0.2, "sawtooth", 0.1);
    tone(220, 0.15, 0.35, "sawtooth", 0.1);
  },
  timeUp: () => {
    tone(440, 0, 0.15, "square", 0.08);
    tone(330, 0.15, 0.35, "square", 0.08);
  },
  go: () => {
    tone(784, 0, 0.12, "square", 0.12);
    tone(1047, 0.1, 0.4, "square", 0.12);
  },
  fanfare: () => {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((f, i) => tone(f, i * 0.13, i === notes.length - 1 ? 0.7 : 0.16, "triangle", 0.2));
  },
};
