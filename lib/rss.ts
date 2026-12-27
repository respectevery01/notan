import { getSiteConfig } from "./siteConfig";
import { siteUrlOrWarn } from "./siteUrl";

export type RssItem = {
  title: string;
  link: string; // path starting with / or absolute
  description?: string;
  date: string; // YYYY-MM-DD
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const abs = (base: string, link: string) => (/^https?:\/\//.test(link) ? link : `${base}${link}`);

export function buildRss(opts: {
  title: string;
  description: string;
  path: string;
  items: RssItem[];
}): string {
  const base = siteUrlOrWarn();
  const cfg = getSiteConfig();
  const lastBuild = opts.items[0]?.date ? new Date(opts.items[0].date).toUTCString() : new Date().toUTCString();
  const itemsXml = opts.items
    .map(
      (it) => `    <item>
      <title>${esc(it.title)}</title>
      <link>${esc(abs(base, it.link))}</link>
      <guid isPermaLink="true">${esc(abs(base, it.link))}</guid>
      <pubDate>${new Date(it.date).toUTCString()}</pubDate>
      ${it.description ? `<description>${esc(it.description)}</description>` : ""}
    </item>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(opts.title)}</title>
    <link>${esc(base + opts.path)}</link>
    <description>${esc(opts.description)}</description>
    <language>zh-CN</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${esc(base + opts.path)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;
}

export const rssResponse = (xml: string) =>
  new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8" } });
