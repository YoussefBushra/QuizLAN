// Builds the offline team app as a static site (for GitHub Pages or any static host)
// and fills the service worker's precache list with every exported file.
import { execSync } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";

const basePath = process.env.BASE_PATH ?? "";
execSync("next build", { stdio: "inherit", env: { ...process.env, STATIC_EXPORT: "1", BASE_PATH: basePath } });

const out = path.resolve("out");
async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = await Promise.all(entries.map((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])));
  return files.flat();
}

const files = (await walk(out))
  .map((f) => path.relative(out, f).split(path.sep).join("/"))
  .filter((f) => f !== "sw.js" && f !== ".nojekyll")
  .filter((f) => !f.endsWith(".woff")) // browsers use the .woff2 versions
  .filter((f) => !/(^|\/)(host|editor|play)(\/|\.|$)/.test(f)); // LAN-only pages aren't needed offline

const urls = files.map((f) => `${basePath}/${f.replace(/(^|\/)index\.html$/, "$1")}`);
const version = Date.now().toString(36);
const swPath = path.join(out, "sw.js");
const sw = (await fs.readFile(swPath, "utf8")).replace("__VERSION__", version);
await fs.writeFile(swPath, `self.__PRECACHE__ = ${JSON.stringify(urls)};\n${sw}`);
await fs.writeFile(path.join(out, ".nojekyll"), "");
console.log(`\nStatic team app ready in ./out (${urls.length} files precached, base "${basePath || "/"}")`);
