/** Public website + download locations (shared by the website, the desktop app and the docs). */

export const REPO_URL = "https://github.com/YoussefBushra/Offline-Kahoot";

/** Where the website (and the installable team-leader app) is hosted, e.g. on Vercel. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");

export const RELEASES_URL = `${REPO_URL}/releases/latest`;

const latest = (file: string) => `${REPO_URL}/releases/latest/download/${file}`;

export const DOWNLOADS = {
  windows: latest("Church-Quiz-Setup.exe"),
  macArm: latest("Church-Quiz-mac-arm64.dmg"),
  macIntel: latest("Church-Quiz-mac-x64.dmg"),
} as const;

/** Team app address: on the website itself use the current origin; elsewhere the configured site. */
export function teamAppUrl(): string {
  if (typeof window !== "undefined" && process.env.NEXT_PUBLIC_STATIC_EXPORT === "1") {
    return `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/team/`;
  }
  return SITE_URL ? `${SITE_URL}/team/` : "";
}
