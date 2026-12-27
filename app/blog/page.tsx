import Link from "next/link";
import { Archive } from "lucide-react";
import SiteHeaderServer from "../../components/SiteHeaderServer";
import SiteFooter from "../../components/SiteFooter";
import { currentPosts } from "../../lib/posts";
import { getSiteConfig } from "../../lib/siteConfig";
import { pageMetadata } from "../../lib/seo";

export function generateMetadata() {
  const cfg = getSiteConfig();
  return pageMetadata({
    title: `博客 — ${cfg.site.title}`,
    description: cfg.site.description || cfg.theme.description,
    path: "/blog/",
  });
}

export default function BlogIndex() {
  const list = currentPosts();
  return (
    <>
      <SiteHeaderServer />
      <main className="blog-main">
        <h1 className="blog-h1">记录对界面与设计的思考。</h1>
        <ul className="blog-list">
          {list.map((p) => (
            <li key={p.slug}>
              <Link href={`/blog/${p.slug}/`} className="blog-list-a">{p.title}</Link>
            </li>
          ))}
        </ul>
        <Link href="/blog/archived/" className="blog-archive-link">
          <Archive size={15} strokeWidth={1.7} aria-hidden="true" />
          <span>浏览已归档的文章</span>
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
