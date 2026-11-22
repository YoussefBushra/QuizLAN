/** Public website + download locations (shared by the website, the desktop app and the docs). */

export const REPO_URL = "https://github.com/YoussefBushra/Offline-Kahoot";

export const RELEASES_URL = `${REPO_URL}/releases/latest`;

const latest = (file: string) => `${REPO_URL}/releases/latest/download/${file}`;

export const DOWNLOADS = {
  windows: latest("Church-Quiz-Setup.exe"),
  macArm: latest("Church-Quiz-mac-arm64.dmg"),
  macIntel: latest("Church-Quiz-mac-x64.dmg"),
} as const;
