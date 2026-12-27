import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import SiteHeaderServer from "../../../components/SiteHeaderServer";
import SiteFooter from "../../../components/SiteFooter";
import { archivedYears, cnMonthDay } from "../../../lib/posts";
import { getSiteConfig } from "../../../lib/siteConfig";
import { pageMetadata } from "../../../lib/seo";

export function generateMetadata() {
  const cfg = getSiteConfig();
  return pageMetadata({
    title: `已归档 · 博客 — ${cfg.site.title}`,
    description: "更早年份的博客文章归档。",
    path: "/blog/archived/",
  });
}

export default function BlogArchived() {
  const years = archivedYears();
  return (
    <>
      <SiteHeaderServer />
      <main className="blog-main">
        <nav className="blog-crumb" aria-label="面包屑">
          <Link href="/blog/" className="blog-crumb-link">
            <ChevronLeft size={14} strokeWidth={1.7} aria-hidden="true" />
            博客
          </Link>
          <span className="blog-crumb-sep">/</span>
          <span>已归档</span>
        </nav>
        <h1 className="blog-h1" style={{ marginBottom: 12 }}>已归档</h1>
        <p className="blog-lede">
          这里存放的是更早的文章。许多文章由于时间久远，对现在的读者来说参考价值有限，因此归档留作纪念。
        </p>
        {years.map(([year, items]) => (
          <section key={year} className="blog-year-block">
            <h2 className="blog-year">{year}</h2>
            <div className="blog-rows">
              {items.map((p) => (
                <Link key={p.slug} href={`/blog/${p.slug}/`} className="blog-row">
                  <span className="blog-row-date">{cnMonthDay(p.date)}</span>
                  <span className="blog-row-title">{p.title}</span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </main>
      <SiteFooter />
    </>
  );
}
