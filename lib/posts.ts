import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";

export type Post = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: string;
  excerpt: string;
  author?: string;
  /** raw MDX body (without frontmatter) */
  source: string;
  /** plain text version for search */
  plain: string;
};

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

function splitFrontmatter(raw: string): { data: Record<string, unknown>; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
  if (!m) return { data: {}, body: raw };
  return { data: (parse(m[1]) as Record<string, unknown>) ?? {}, body: raw.slice(m[0].length) };
}

/** Rough markdown -> plain text for search indexing. */
export function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}[#>]+\s?/gm, "")
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function loadPosts(): Post[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".mdx")).sort();
  const posts: Post[] = [];
  for (const f of files) {
    const raw = fs.readFileSync(path.join(BLOG_DIR, f), "utf8");
    const { data, body } = splitFrontmatter(raw);
    const slug = String(data.slug ?? f.replace(/\.mdx$/, ""));
    posts.push({
      slug,
      title: String(data.title ?? slug),
      date: String(data.date ?? "1970-01-01"),
      category: String(data.category ?? ""),
      excerpt: String(data.excerpt ?? ""),
      author: typeof data.author === "string" && data.author.trim() ? data.author.trim() : undefined,
      source: body.trim(),
      plain: stripMarkdown(body),
    });
  }
  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export const POSTS: Post[] = loadPosts();

export const CURRENT_YEAR = new Date().getFullYear();
export const yearOf = (p: Post) => Number(p.date.slice(0, 4));
export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug);
export const byDateDesc = (a: Post, b: Post) => (a.date < b.date ? 1 : -1);
export const currentPosts = () => POSTS.filter((p) => yearOf(p) === CURRENT_YEAR);
export const archivedPosts = () => POSTS.filter((p) => yearOf(p) < CURRENT_YEAR);
export const archivedYears = () => {
  const m = new Map<number, Post[]>();
  for (const p of archivedPosts()) {
    const y = yearOf(p);
    if (!m.has(y)) m.set(y, []);
    m.get(y)!.push(p);
  }
  return [...m.entries()].sort((a, b) => b[0] - a[0]);
};
export const cnDate = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return `${y} 年 ${m} 月 ${day} 日`;
};
export const cnMonthDay = (d: string) => {
  const [, m, day] = d.split("-").map(Number);
  return `${m} 月 ${day} 日`;
};
