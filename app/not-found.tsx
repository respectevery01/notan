import Link from "next/link";
import SiteHeaderServer from "../components/SiteHeaderServer";
import SiteFooter from "../components/SiteFooter";

export default function NotFound() {
  return (
    <>
      <SiteHeaderServer />
      <main className="blog-main">
        <h1 className="blog-h1">找不到这个页面</h1>
        <p className="blog-lede">这一页不存在，或者地址换了。</p>
        <p style={{ fontSize: 15, lineHeight: "26px", display: "flex", gap: 16, flexWrap: "wrap" }}>
          <Link href="/">回到首页</Link>
          <Link href="/notes/">读笔记</Link>
          <Link href="/blog/">看博客</Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
