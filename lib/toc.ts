import GithubSlugger from "github-slugger";
import type { TocItem } from "../components/TocTicks";

/** Build the TOC from markdown headings; slugs match rehype-slug's ids. */
export function buildToc(source: string): TocItem[] {
  const slugger = new GithubSlugger();
  const items: TocItem[] = [];
  let inCode = false;
  for (const line of source.split("\n")) {
    if (/^\s*```/.test(line)) { inCode = !inCode; continue; }
    if (inCode) continue;
    const m = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const text = m[2].replace(/`/g, "").replace(/\*\*/g, "");
    const id = slugger.slug(text);
    if (m[1].length === 2) items.push({ id, text });
    else items.push({ id, text, h3: true });
  }
  return items;
}
