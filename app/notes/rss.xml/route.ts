import { CHAPTERS } from "../../../lib/chapters";
import { getSiteConfig } from "../../../lib/siteConfig";
import { buildRss, rssResponse } from "../../../lib/rss";

export const dynamic = "force-static";

export function GET() {
  const cfg = getSiteConfig();
  const items = CHAPTERS.filter((c) => c.slug).map((c) => ({
    title: c.label,
    link: `/notes/${c.slug}/`,
    date: "2026-01-01",
  }));
  return rssResponse(buildRss({ title: `${cfg.site.title} — 笔记`, description: cfg.site.description, path: "/notes/rss.xml", items }));
}
