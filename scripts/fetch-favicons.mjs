// Fetch favicons for friend links into public/friends/<host>.png
import { mkdirSync, readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "friends");
mkdirSync(outDir, { recursive: true });

const cfg = parse(readFileSync(join(root, "site.config.yaml"), "utf8")) ?? {};
const friends = Array.isArray(cfg.friends) ? cfg.friends : [];

let fetched = 0;
for (const f of friends) {
  if (!f || typeof f.url !== "string" || f.avatar) continue;
  let host;
  try {
    host = new URL(f.url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    continue;
  }
  if (!host) continue;
  const out = join(outDir, `${host}.png`);
  if (existsSync(out) && statSync(out).size > 0) continue;
  const api = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
  try {
    execFileSync("curl", ["-fsSL", "--max-time", "20", api, "-o", out]);
    if (!existsSync(out) || statSync(out).size === 0) {
      console.warn(`empty favicon for ${host}`);
      continue;
    }
    fetched++;
    console.log(`✓ ${host}.png`);
  } catch (e) {
    console.warn(`failed ${host}: ${String(e).slice(0, 80)}`);
  }
}
console.log(`done: ${fetched} fetched, ${friends.length} friends`);
