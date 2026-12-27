// Fetch real book covers from Open Library into public/books/<slug>.jpg
// Usage: npm run covers  (resolves books in site.config.yaml that have no cover yet)
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "books");
mkdirSync(outDir, { recursive: true });

const cfg = parse(readFileSync(join(root, "site.config.yaml"), "utf8")) ?? {};
const books = Array.isArray(cfg.books) ? cfg.books : [];
const proxy = process.env.HTTPS_PROXY || "http://127.0.0.1:7897";
const slug = (s) =>
  String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

for (const b of books) {
  if (!b || !b.title || b.cover) continue;
  const s = slug(b.title);
  if (!s) continue;
  const out = join(outDir, `${s}.jpg`);
  if (existsSync(out)) {
    console.log("exists:", s, "-> add cover: /books/" + s + ".jpg");
    continue;
  }
  const q = encodeURIComponent(`${b.title} ${b.author ?? ""}`);
  let coverId = null;
  try {
    const json = execFileSync("curl", ["-sL", "-m", "25", "-x", proxy, `https://openlibrary.org/search.json?q=${q}&limit=1`]).toString();
    coverId = JSON.parse(json)?.docs?.[0]?.cover_i ?? null;
  } catch (e) {
    console.warn("search failed:", b.title, String(e).slice(0, 80));
  }
  if (!coverId) {
    console.warn("no cover found:", b.title);
    continue;
  }
  execFileSync("curl", ["-sL", "-m", "40", "-x", proxy, "-o", out, `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`]);
  console.log("✓", b.title, "-> /books/" + s + ".jpg");
}
