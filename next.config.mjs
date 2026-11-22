// Plain JS (not .ts) so the desktop app can load it without the TypeScript compiler.

/**
 * Two builds from one codebase:
 *  - default: served by server.ts on the host laptop (LAN mode + editor + host screens)
 *  - STATIC_EXPORT=1: the public website (Vercel): landing page, downloads, guide, contact form
 */
const isStatic = process.env.STATIC_EXPORT === "1";
const basePath = isStatic ? process.env.BASE_PATH || "" : "";

/** @type {import("next").NextConfig} */
const nextConfig = {
  ...(isStatic ? { output: "export", trailingSlash: true, basePath, images: { unoptimized: true } } : {}),
  env: {
    NEXT_PUBLIC_STATIC_EXPORT: isStatic ? "1" : "",
    NEXT_PUBLIC_BASE_PATH: basePath,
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
