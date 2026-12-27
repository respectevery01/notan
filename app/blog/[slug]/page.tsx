import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Archive, ArrowLeft, ArrowRight, CalendarDays, CreativeCommons, FolderOpen, UserRound } from "lucide-react";
import SiteHeaderServer from "../../../components/SiteHeaderServer";
import SiteFooter from "../../../components/SiteFooter";
import TocTicks from "../../../components/TocTicks";
import { POSTS, postBySlug, yearOf, cnDate, CURRENT_YEAR, byDateDesc } from "../../../lib/posts";
import { getSiteConfig } from "../../../lib/siteConfig";
import { renderMdx, mdxComponents } from "../../../lib/mdx";
import { pageMetadata, articleJsonLd } from "../../../lib/seo";
import { siteUrlOrWarn } from "../../../lib/siteUrl";

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = postBySlug(slug);
  const cfg = getSiteConfig();
  if (!post) return { title: `找不到文章 — ${cfg.site.title}` };
  return pageMetadata({
    title: `${post.title} — ${cfg.site.title}`,
    description: post.excerpt,
    path: `/blog/${post.slug}/`,
    type: "article",
    publishedTime: post.date,
    authors: [post.author || cfg.site.author],
    tags: post.category ? [post.category] : undefined,
  });
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = postBySlug(slug);
  if (!post) return notFound();
  const cfg = getSiteConfig();
  const archived = yearOf(post) < CURRENT_YEAR;
  const { Content: MDXContent, toc } = await renderMdx(post.source);
  const base = siteUrlOrWarn();
  const jsonLd = articleJsonLd({
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    date: post.date,
    category: post.category,
    author: post.author,
    url: `${base}/blog/${post.slug}/`,
  });

  const ordered = [...POSTS].sort(byDateDesc);
  const idx = ordered.findIndex((p) => p.slug === post.slug);
  const older = idx >= 0 && idx < ordered.length - 1 ? ordered[idx + 1] : null; // 上一篇
  const newer = idx > 0 ? ordered[idx - 1] : null; // 下一篇

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <SiteHeaderServer />
      <main className="blog-post-main">
        <article className="blog-post">
          <div className="blog-meta">
            <Link href="/blog/" className="blog-meta-item blog-meta-back">
              <ArrowLeft size={14} strokeWidth={1.7} aria-hidden="true" />
              博客
            </Link>
            <span className="blog-meta-item">
              <CalendarDays size={14} strokeWidth={1.7} aria-hidden="true" />
              {cnDate(post.date)}
            </span>
            <span className="blog-meta-item">
              <FolderOpen size={14} strokeWidth={1.7} aria-hidden="true" />
              {post.category}
            </span>
            <span className="blog-meta-item">
              <UserRound size={14} strokeWidth={1.7} aria-hidden="true" />
              {post.author || cfg.site.author}
            </span>
          </div>
          <h1 className="blog-title">{post.title}</h1>

          {archived && (
            <div className="blog-alert" role="alert">
              <Archive size={16} strokeWidth={1.7} aria-hidden="true" />
              <div className="blog-alert-body">
                <div className="blog-alert-title">这篇文章已归档。</div>
                <p className="blog-alert-desc">
                  这篇文章发布于超过 1 年前，已被标记为「已归档」。其中的信息或观点可能都已经过时。
                </p>
              </div>
            </div>
          )}

          <div className="blog-body prose">
            <MDXContent components={mdxComponents} />
          </div>

          <nav className="blog-pn" aria-label="文章导航">
            {older ? (
              <Link href={`/blog/${older.slug}/`} className="blog-pn-item">
                <span className="blog-pn-label">
                  <ArrowLeft size={13} strokeWidth={1.7} aria-hidden="true" />
                  上一篇
                </span>
                <span className="blog-pn-title">{older.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {newer ? (
              <Link href={`/blog/${newer.slug}/`} className="blog-pn-item blog-pn-next">
                <span className="blog-pn-label">
                  下一篇
                  <ArrowRight size={13} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="blog-pn-title">{newer.title}</span>
              </Link>
            ) : (
              <span />
            )}
          </nav>

          <div className="blog-post-foot">
            <div className="blog-post-meta">
              <span className="blog-meta-item">
                <CalendarDays size={14} strokeWidth={1.7} aria-hidden="true" />
                {cnDate(post.date)}{archived ? "，超过 1 年前" : ""}
              </span>
              <span className="blog-meta-item">
                <CreativeCommons size={14} strokeWidth={1.7} aria-hidden="true" />
                CC BY-NC 4.0
              </span>
            </div>
          </div>
        </article>
      </main>
      <SiteFooter />
      <TocTicks items={toc} gap={cfg.toc.gap} edge={cfg.toc.edge} />
    </>
  );
}
