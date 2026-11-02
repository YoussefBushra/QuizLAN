"use client";
import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";

/** Reads QR codes with the laptop webcam (works offline; needs localhost or https). */
export function QRScanner({ onResult }: { onResult: (text: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const cb = useRef(onResult);
  useEffect(() => {
    cb.current = onResult;
  });

  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setInterval> | null = null;
    let lastText = "";
    let lastAt = 0;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        const v = video.current!;
        v.srcObject = stream;
        await v.play();
        timer = setInterval(() => {
          const c = canvas.current;
          if (!c || v.videoWidth === 0) return;
          c.width = v.videoWidth;
          c.height = v.videoHeight;
          const ctx = c.getContext("2d", { willReadFrequently: true })!;
          ctx.drawImage(v, 0, 0);
          const img = ctx.getImageData(0, 0, c.width, c.height);
          const code = jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
          if (code?.data && (code.data !== lastText || Date.now() - lastAt > 4000)) {
            lastText = code.data;
            lastAt = Date.now();
            cb.current(code.data);
          }
        }, 250);
      } catch (e) {
        setError((e as Error).message || "Camera not available");
      }
    })();
    return () => {
      if (timer) clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-2xl bg-black">
      <video ref={video} muted playsInline className="aspect-video w-full object-cover" />
      <canvas ref={canvas} hidden />
      <div className="pointer-events-none absolute inset-8 rounded-2xl border-4 border-white/70" />
      {error && <p className="absolute inset-x-0 bottom-0 bg-red-600 p-2 text-center text-sm font-bold text-white">{error}</p>}
    </div>
  );
}
