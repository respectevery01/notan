import { CHAPTERS } from "./chapters";
import { POSTS } from "./posts";
import { BITS } from "./bits";
import type { SearchDoc } from "./search";

/** Server-only: build the search index handed to client components as props. */
export function buildSearchIndex(): SearchDoc[] {
  const docs: SearchDoc[] = [];
  for (const c of CHAPTERS) {
    docs.push({
      kind: "note",
      title: c.label,
      href: c.slug ? `/notes/${c.slug}/` : "/notes/",
      detail: "笔记章节",
      text: `${c.label} ${c.slug}`.toLowerCase(),
    });
  }
  for (const p of POSTS) {
    docs.push({
      kind: "post",
      title: p.title,
      href: `/blog/${p.slug}/`,
      detail: p.excerpt,
      text: `${p.title} ${p.category} ${p.excerpt} ${p.plain}`.toLowerCase(),
    });
  }
  for (const b of BITS) {
    docs.push({
      kind: "bit",
      title: b.text,
      href: `/bits/#${b.id}`,
      detail: b.date.replace(/^\d{4}-/, ""),
      text: b.text.toLowerCase(),
    });
  }
  return docs;
}
