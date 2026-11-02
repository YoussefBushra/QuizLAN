import type { NextConfig } from "next";

/**
 * Two builds from one codebase:
 *  - default: served by server.ts on the host laptop (LAN mode + editor + host screens)
 *  - STATIC_EXPORT=1: a static site (GitHub Pages) used as the installable offline team app
 */
const isStatic = process.env.STATIC_EXPORT === "1";
const basePath = isStatic ? process.env.BASE_PATH || "" : "";

const nextConfig: NextConfig = {
  ...(isStatic ? { output: "export" as const, trailingSlash: true, basePath, images: { unoptimized: true } } : {}),
  env: {
    NEXT_PUBLIC_STATIC_EXPORT: isStatic ? "1" : "",
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_TEAM_APP_URL:
      process.env.NEXT_PUBLIC_TEAM_APP_URL || "https://youssefbushra.github.io/Offline-Kahoot/team/",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
