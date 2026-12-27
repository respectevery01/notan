import type { Metadata } from "next";
import { getSiteConfig } from "./siteConfig";
import { siteUrlOrWarn } from "./siteUrl";

type MetaOpts = {
  /** full document title (usually "页面 — 站点") */
  title?: string;
  description?: string;
  /** canonical path like "/blog/" */
  path?: string;
  type?: "website" | "article";
  publishedTime?: string;
  authors?: string[];
  tags?: string[];
  noindex?: boolean;
};

/** Per-page metadata with description / canonical / Open Graph / Twitter defaults. */
export function pageMetadata(opts: MetaOpts = {}): Metadata {
  const cfg = getSiteConfig();
  const description = opts.description || cfg.site.description || cfg.theme.description;
  const title = opts.title || cfg.site.title;
  return {
    title,
    description,
    ...(opts.path ? { alternates: { canonical: opts.path } } : {}),
    ...(opts.noindex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: opts.type ?? "website",
      siteName: cfg.site.title,
      title,
      description,
      locale: "zh_CN",
      images: [{ url: "/og.png", width: 1200, height: 630 }],
      ...(opts.path ? { url: opts.path } : {}),
      ...(opts.type === "article"
        ? { publishedTime: opts.publishedTime, authors: opts.authors, tags: opts.tags }
        : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}

const scriptJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

const socialProfiles = () =>
  getSiteConfig()
    .home.links.map((l) => l.href)
    .filter((href) => /^https?:\/\//.test(href));

/** Organization JSON-LD (site owner / brand entity + founder). */
export function organizationJsonLd(): string {
  const cfg = getSiteConfig();
  const base = siteUrlOrWarn();
  const sameAs = socialProfiles();
  return scriptJson({
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${base}/#organization`,
    name: cfg.site.title,
    url: `${base}/`,
    founder: { "@type": "Person", "@id": `${base}/#person`, name: cfg.site.author },
    ...(sameAs.length ? { sameAs } : {}),
  });
}

/** WebSite JSON-LD (site name, author, social profiles). */
export function websiteJsonLd(): string {
  const cfg = getSiteConfig();
  const sameAs = socialProfiles();
  return scriptJson({
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrlOrWarn()}/#website`,
    name: cfg.site.title,
    description: cfg.site.description || cfg.theme.description,
    inLanguage: "zh-CN",
    author: { "@type": "Person", name: cfg.site.author },
    ...(sameAs.length ? { sameAs } : {}),
  });
}

/** BlogPosting JSON-LD for an article page. */
export function articleJsonLd(post: {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  category?: string;
  author?: string;
  url: string;
}): string {
  const cfg = getSiteConfig();
  return scriptJson({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.date,
    inLanguage: "zh-CN",
    author: { "@type": "Person", name: post.author || cfg.site.author },
    publisher: { "@type": "Organization", name: cfg.site.title },
    mainEntityOfPage: post.url,
    ...(post.category ? { articleSection: post.category } : {}),
  });
}
