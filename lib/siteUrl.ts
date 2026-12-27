/** Site origin for canonical URLs, Open Graph, sitemap and RSS. Set SITE_URL at build time. */
export const FALLBACK_SITE_URL = "https://example.com";

let warned = false;

export function getSiteUrl(): string {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const raw = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "");
  return raw.trim().replace(/\/+$/, "");
}

export function siteUrlOrWarn(): string {
  const u = getSiteUrl();
  if (!u) {
    if (!warned) {
      warned = true;
      console.warn(
        "[notan] SITE_URL is not set — canonical / og:url / sitemap will point at the placeholder origin. " +
          "Set SITE_URL=https://your.domain (no trailing slash) when building for production."
      );
    }
    return FALLBACK_SITE_URL;
  }
  return u;
}
