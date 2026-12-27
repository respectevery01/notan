import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SiteHeaderServer from "../components/SiteHeaderServer";
import SiteFooter from "../components/SiteFooter";
import { getSiteConfig } from "../lib/siteConfig";

export function generateMetadata(): Metadata {
  const cfg = getSiteConfig();
  return {
    title: `页面不存在 — ${cfg.site.title}`,
    description: "这一页不存在，或者地址已经换了。",
    robots: { index: false, follow: true },
  };
}

export default function NotFound() {
  return (
    <>
      <SiteHeaderServer />
      <main className="nf-main">
        <p className="nf-code" aria-hidden="true">404</p>
        <h1 className="nf-h1">页面不存在</h1>
        <p className="nf-lede">这一页不存在，或者地址已经换了。</p>
        <div className="nf-actions">
          <Link href="/" className="home-pill">
            回到首页 <ArrowRight size={14} strokeWidth={1.8} className="home-arrow" aria-hidden="true" />
          </Link>
          <Link href="/notes/" className="nf-link">读笔记</Link>
          <Link href="/blog/" className="nf-link">看博客</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
