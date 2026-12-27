import type { MetadataRoute } from "next";
import { CHAPTERS } from "../lib/chapters";
import { POSTS } from "../lib/posts";
import { siteUrlOrWarn } from "../lib/siteUrl";
import { noteDoc, noteDocMtime } from "../lib/noteDocs";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrlOrWarn();
  const entries: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/notes/`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/blog/`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/blog/archived/`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/friends/`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/bits/`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/books/`, changeFrequency: "weekly", priority: 0.5 },
  ];
  for (const c of CHAPTERS) {
    if (!c.slug) continue;
    if (!noteDoc(c.slug)) continue; // skip empty placeholder chapters
    entries.push({
      url: `${base}/notes/${c.slug}/`,
      lastModified: noteDocMtime(c.slug) ?? undefined,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }
  for (const p of POSTS) {
    entries.push({ url: `${base}/blog/${p.slug}/`, lastModified: new Date(p.date), changeFrequency: "yearly", priority: 0.7 });
  }
  return entries;
}
