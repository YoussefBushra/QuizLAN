"use client";
/**
 * Detects the visitor's computer so the website can offer the right download first.
 * Apple chip vs Intel Mac can't always be told apart (Safari hides it); when unsure we
 * suggest Apple chip (every Mac sold since 2021) and show the Intel link right below.
 */
import { useEffect, useState } from "react";

export type DetectedOS = "windows" | "mac-arm" | "mac-intel" | "mac-unknown" | "android" | "ios" | "linux" | "unknown";

interface UAData {
  platform?: string;
  mobile?: boolean;
  getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string; platform?: string }>;
}

function macChipFromWebGL(): "arm" | "intel" | null {
  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl") ?? canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    if (!gl) return null;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    if (/apple m\d|apple gpu/i.test(renderer)) return "arm";
    if (/intel|amd|radeon|nvidia/i.test(renderer)) return "intel";
  } catch {}
  return null;
}

export async function detectOS(): Promise<DetectedOS> {
  if (typeof navigator === "undefined") return "unknown";
  const ua = navigator.userAgent;
  const uaData = (navigator as Navigator & { userAgentData?: UAData }).userAgentData;
  const platform = (uaData?.platform || navigator.platform || "").toLowerCase();

  // iPadOS reports itself as a Mac, but has touch.
  const isIPad = /macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
  if (/iphone|ipod/i.test(ua) || isIPad) return "ios";
  if (/android/i.test(ua)) return "android";
  if (platform.includes("win") || /windows/i.test(ua)) return "windows";

  if (platform.includes("mac") || /mac os x/i.test(ua)) {
    try {
      const hints = await uaData?.getHighEntropyValues?.(["architecture"]);
      if (hints?.architecture === "arm") return "mac-arm";
      if (hints?.architecture === "x86") return "mac-intel";
    } catch {}
    const chip = macChipFromWebGL();
    return chip === "arm" ? "mac-arm" : chip === "intel" ? "mac-intel" : "mac-unknown";
  }
  if (platform.includes("linux") || /linux|cros/i.test(ua)) return "linux";
  return "unknown";
}

/** `null` until detection has run (avoids a wrong flash during the first render). */
export function useDetectedOS(): DetectedOS | null {
  const [os, setOS] = useState<DetectedOS | null>(null);
  useEffect(() => {
    let alive = true;
    void detectOS().then((v) => alive && setOS(v));
    return () => {
      alive = false;
    };
  }, []);
  return os;
}
