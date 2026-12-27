import fs from "node:fs";
import path from "node:path";

const NOTES_DIR = path.join(process.cwd(), "content", "notes");

/** Raw MDX body for a chapter, or null when the chapter has no content yet. */
export function noteDoc(slug: string): string | null {
  const f = path.join(NOTES_DIR, `${slug}.mdx`);
  if (!fs.existsSync(f)) return null;
  return fs.readFileSync(f, "utf8").trim();
}

/** Chapter slugs that have a content file ("" if the Hello page has one). */
export function writtenSlugs(): string[] {
  if (!fs.existsSync(NOTES_DIR)) return [];
  return fs
    .readdirSync(NOTES_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""))
    .map((s) => (s === "hello" ? "" : s));
}

/** Last modified time of a chapter's MDX file (for sitemap lastmod). */
export function noteDocMtime(slug: string): Date | null {
  const f = path.join(NOTES_DIR, `${slug}.mdx`);
  return fs.existsSync(f) ? fs.statSync(f).mtime : null;
}
