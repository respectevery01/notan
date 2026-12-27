export type SearchKind = "note" | "post" | "bit";

export type SearchHit = {
  kind: SearchKind;
  title: string;
  href: string;
  detail: string;
};

export type SearchDoc = SearchHit & { text: string };

export const KIND_LABEL: Record<SearchKind, string> = {
  note: "笔记",
  post: "博客",
  bit: "絮语",
};

const norm = (s: string) => s.toLowerCase();

function snippet(text: string, q: string): string {
  const t = text.replace(/\s+/g, " ").trim();
  const i = norm(t).indexOf(q);
  if (i < 0) return t.slice(0, 60);
  const start = Math.max(0, i - 20);
  return (start > 0 ? "…" : "") + t.slice(start, start + 70) + (start + 70 < t.length ? "…" : "");
}

/** Client-side search over a prebuilt index (works in browser, no fs imports). */
export function searchDocs(docs: SearchDoc[], raw: string): SearchHit[] {
  const q = norm(raw.trim());
  if (!q) return [];
  const out: { hit: SearchHit; score: number }[] = [];
  for (const d of docs) {
    const title = norm(d.title);
    let score = 0;
    if (title === q) score = 5;
    else if (title.includes(q)) score = 3;
    else if (d.text.includes(q)) score = 2;
    if (!score) continue;
    out.push({
      hit: {
        kind: d.kind,
        title: d.kind === "bit" ? snippet(d.title, q) || d.title : d.title,
        href: d.href,
        detail: d.detail,
      },
      score,
    });
  }
  return out.sort((a, b) => b.score - a.score).map((x) => x.hit);
}
