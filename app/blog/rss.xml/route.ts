import { POSTS, byDateDesc } from "../../../lib/posts";
import { getSiteConfig } from "../../../lib/siteConfig";
import { buildRss, rssResponse } from "../../../lib/rss";

export const dynamic = "force-static";

export function GET() {
  const cfg = getSiteConfig();
  const items = [...POSTS].sort(byDateDesc).map((p) => ({
    title: p.title,
    link: `/blog/${p.slug}/`,
    description: p.excerpt,
    date: p.date,
  }));
  return rssResponse(buildRss({ title: `${cfg.site.title} — 博客`, description: cfg.site.description, path: "/blog/rss.xml", items }));
}
