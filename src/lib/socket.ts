"use client";
import { useEffect, useState } from "react";
import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;

/** One shared Socket.IO connection to the host laptop (same origin). */
export function getSocket(): Socket {
  if (!socket) {
    socket = io({ transports: ["websocket", "polling"], reconnectionDelay: 500, reconnectionDelayMax: 2000 });
  }
  return socket;
}

export function useConnected() {
  const [connected, setConnected] = useState(() => (typeof window !== "undefined" ? getSocket().connected : false));
  useEffect(() => {
    const s = getSocket();
    const on = () => setConnected(true);
    const off = () => setConnected(false);
    s.on("connect", on);
    s.on("disconnect", off);
    // The socket may have connected before this effect subscribed: sync once now.
    if (s.connected) on();
    return () => {
      s.off("connect", on);
      s.off("disconnect", off);
    };
  }, []);
  return connected;
}

/** Emit with an acknowledgement, as a promise. */
export function emitAck<T = object>(event: string, ...args: unknown[]): Promise<{ ok: true } & T> {
  return new Promise((resolve, reject) => {
    getSocket()
      .timeout(8000)
      .emit(event, ...args, (err: Error | null, res: ({ ok: true } & T) | { ok: false; error: string }) => {
        if (err) return reject(new Error("The host laptop didn't answer"));
        if (!res.ok) return reject(new Error(res.error));
        resolve(res);
      });
  });
}
