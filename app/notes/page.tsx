import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import SiteHeaderServer from "../../components/SiteHeaderServer";
import Sidebar from "../../components/Sidebar";
import NotesMobileBar from "../../components/NotesMobileBar";
import TocTicks from "../../components/TocTicks";
import TypographyDock from "../../components/TypographyDock";
import LikeRow from "../../components/LikeRow";
import HeroSky from "../../components/HeroSky";
import { getSiteConfig } from "../../lib/siteConfig";
import { pageMetadata } from "../../lib/seo";
import { noteDoc, writtenSlugs } from "../../lib/noteDocs";
import { renderMdx, mdxComponents } from "../../lib/mdx";

export function generateMetadata(): Metadata {
  const cfg = getSiteConfig();
  return pageMetadata({
    title: `如何配置 — ${cfg.site.title}`,
    description: "把站点名字、导航、页脚、文章与作者，改成你自己的样子。",
    path: "/notes/",
  });
}

export default async function NotesHello() {
  const cfg = getSiteConfig();
  const author = cfg.site.author || "Jask";
  const source = noteDoc("hello") ?? "";
  const { Content: MDXContent, toc } = await renderMdx(source);

  return (
    <>
      <div className="notes-page">
        <SiteHeaderServer />
        <NotesMobileBar sections={toc} written={writtenSlugs()} />
        <Sidebar written={writtenSlugs()} />
        <main className="main">
          <div className="wrap">
            <header className="hero hero-sky">
              <HeroSky />
              <div className="hero-inner">
                <BookOpen size={50} strokeWidth={1.5} />
                <h1>如何配置</h1>
              </div>
            </header>
            <article className="prose">
              <MDXContent components={mdxComponents} />
              <div className="notes-sig">
                <img src="/avatar.svg" alt="" width={30} height={30} />
                <span>{author}</span>
              </div>
              <LikeRow blockDislike={cfg.feedback.blockDislike} />
            </article>
          </div>
        </main>
      </div>
      <TocTicks items={toc} gap={cfg.toc.gap} edge={cfg.toc.edge} />
      <TypographyDock />
    </>
  );
}
