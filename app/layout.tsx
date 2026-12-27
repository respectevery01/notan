import type { Metadata } from "next";
import { getSiteConfig } from "../lib/siteConfig";
import { siteUrlOrWarn } from "../lib/siteUrl";
import { websiteJsonLd, organizationJsonLd } from "../lib/seo";
import "./globals.css";

export function generateMetadata(): Metadata {
  const cfg = getSiteConfig();
  const base = siteUrlOrWarn();
  return {
    metadataBase: new URL(base),
    title: { default: cfg.site.title, template: `%s` },
    description: cfg.site.description || cfg.theme.description,
    openGraph: {
      type: "website",
      siteName: cfg.site.title,
      title: cfg.site.title,
      description: cfg.site.description || cfg.theme.description,
      url: "/",
      images: [{ url: "/og.png", width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", images: ["/og.png"] },
  };
}

const themeScript = `(function(){try{var t=localStorage.getItem('cuvii-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.dataset.theme='dark';}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const a = getSiteConfig().analytics;
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: websiteJsonLd() }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: organizationJsonLd() }} />
        {a.umami && (
          <script async src={a.umami.src} data-website-id={a.umami.websiteId} />
        )}
        {a.ga4 && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${a.ga4}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${a.ga4}');`,
              }}
            />
          </>
        )}
        {a.clarity && (
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${a.clarity}");`,
            }}
          />
        )}
      </head>
      <body>{children}</body>
    </html>
  );
}
