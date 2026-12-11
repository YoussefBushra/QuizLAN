/** Public website + download locations (shared by the website, the desktop app and the docs). */

export const REPO_URL = "https://github.com/YoussefBushra/Offline-Kahoot";

export const RELEASES_URL = `${REPO_URL}/releases/latest`;

const latest = (file: string) => `${REPO_URL}/releases/latest/download/${file}`;

export const DOWNLOADS = {
  windows: latest("KahootBP-Setup.exe"),
  macArm: latest("KahootBP-mac-arm64.dmg"),
  macIntel: latest("KahootBP-mac-x64.dmg"),
} as const;
