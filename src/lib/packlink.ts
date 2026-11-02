import { isContestPack, type ContestPack } from "./pack";

/** Packs travel inside a link's #hash (never sent to any server): base64url(JSON). */
export function packToHash(pack: ContestPack): string {
  const bytes = new TextEncoder().encode(JSON.stringify(pack));
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return "pack=" + btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function packFromHash(hash: string): ContestPack | null {
  const m = hash.match(/pack=([A-Za-z0-9_-]+)/);
  if (!m) return null;
  try {
    const b64 = m[1].replace(/-/g, "+").replace(/_/g, "/");
    const s = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
    const bytes = Uint8Array.from(s, (c) => c.charCodeAt(0));
    const pack = JSON.parse(new TextDecoder().decode(bytes));
    return isContestPack(pack) ? pack : null;
  } catch {
    return null;
  }
}

export function teamLink(base: string, pack: ContestPack): string {
  return `${base.replace(/#.*$/, "")}#${packToHash(pack)}`;
}
