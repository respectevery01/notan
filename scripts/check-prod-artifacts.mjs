#!/usr/bin/env node
/**
 * Verify production build artifacts: canonical, Open Graph, sitemap and robots.
 * Usage: SITE_URL=https://your.domain npm run build && SITE_URL=https://your.domain npm run check:prod-artifacts
 */
import fs from "node:fs";
import path from "node:path";

const siteUrl = (process.env.SITE_URL || "").trim().replace(/\/+$/, "");
if (!siteUrl) {
  console.error("✗ SITE_URL is not set. Re-run with SITE_URL=https://your.domain");
  process.exit(1);
}

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const errors = [];
const check = (cond, msg) => { if (!cond) errors.push(msg); };

try {
  const files = [
    ".next/server/app/sitemap.xml.body",
    ".next/server/app/robots.txt.body",
    ".next/server/app/blog/style-guide.html",
  ];
  for (const f of files) check(fs.existsSync(path.join(root, f)), `missing ${f}`);

  if (!errors.length) {
    const sm = read(".next/server/app/sitemap.xml.body");
    check(sm.includes(`<loc>${siteUrl}/</loc>`), "sitemap: missing home url");
    check(sm.includes(`<loc>${siteUrl}/blog/style-guide/</loc>`), "sitemap: missing style-guide post");
    check(sm.includes(`<loc>${siteUrl}/notes/typography/</loc>`), "sitemap: missing typography chapter");

    const robots = read(".next/server/app/robots.txt.body");
    check(robots.includes(`Sitemap: ${siteUrl}/sitemap.xml`), "robots: missing Sitemap line");

    const post = read(".next/server/app/blog/style-guide.html");
    check(post.includes(`<link rel="canonical" href="${siteUrl}/blog/style-guide/"`), "post: wrong canonical");
    check(post.includes(`property="og:url" content="${siteUrl}/blog/style-guide/"`), "post: wrong og:url");
    check(post.includes('property="og:title"'), "post: missing og:title");
  }
} catch (e) {
  errors.push(String(e));
}

if (errors.length) {
  for (const e of errors) console.error("✗ " + e);
  process.exit(1);
}
console.log(`✓ prod artifacts ok (${siteUrl})`);
