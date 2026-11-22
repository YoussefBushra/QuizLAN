// Builds the public website (landing page, downloads, guide) as a static site for Vercel.
// The contact form's backend lives in /api (a Vercel function), not in this export.
import { execSync } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";

const basePath = process.env.BASE_PATH ?? "";
execSync("next build", { stdio: "inherit", env: { ...process.env, STATIC_EXPORT: "1", BASE_PATH: basePath } });

const out = path.resolve("out");
// Host-only screens can't work without the desktop app's server, so they aren't published.
for (const dir of ["host", "editor", "play"]) await fs.rm(path.join(out, dir), { recursive: true, force: true });
await fs.writeFile(path.join(out, ".nojekyll"), "");
console.log(`\nWebsite ready in ./out (base "${basePath || "/"}")`);
