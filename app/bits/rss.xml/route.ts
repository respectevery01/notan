import { bitsByDateDesc } from "../../../lib/bits";
import { getSiteConfig } from "../../../lib/siteConfig";
import { buildRss, rssResponse } from "../../../lib/rss";

export const dynamic = "force-static";

export function GET() {
  const cfg = getSiteConfig();
  const items = bitsByDateDesc().map((b) => ({
    title: b.text.slice(0, 40),
    link: `/bits/#${b.id}`,
    description: b.text,
    date: b.date,
  }));
  return rssResponse(buildRss({ title: `${cfg.site.title} — 絮语`, description: cfg.site.description, path: "/bits/rss.xml", items }));
}
