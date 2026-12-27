import { notFound } from "next/navigation";
import { Type, MessageSquareQuote, Layers, Palette, Sparkles, LayoutGrid, Shapes, ListTree, MousePointer2, CirclePlay, Bot, ListChecks, BookOpen } from "lucide-react";
import SiteHeaderServer from "../../../components/SiteHeaderServer";
import Sidebar from "../../../components/Sidebar";
import TocTicks from "../../../components/TocTicks";
import LikeRow from "../../../components/LikeRow";
import UrgeButton from "../../../components/UrgeButton";
import TypographyDock from "../../../components/TypographyDock";
import HeroSky from "../../../components/HeroSky";
import NotesMobileBar from "../../../components/NotesMobileBar";
import { CHAPTERS, chapterBySlug } from "../../../lib/chapters";
import { getSiteConfig } from "../../../lib/siteConfig";
import { noteDoc, writtenSlugs } from "../../../lib/noteDocs";
import { renderMdx, mdxComponents } from "../../../lib/mdx";
import { pageMetadata } from "../../../lib/seo";
import { stripMarkdown } from "../../../lib/posts";

const ICONS: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  "": Layers, tokens: Layers, color: Palette, typography: Type, icons: Sparkles,
  layout: LayoutGrid, components: Shapes, "information-architecture": ListTree,
  wording: MessageSquareQuote, feedback: MousePointer2, motion: CirclePlay,
  "agent-ergonomics": Bot, "craft-checklist": ListChecks, resources: BookOpen,
};

export function generateStaticParams() {
  return CHAPTERS.filter((c) => c.slug).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ch = chapterBySlug(slug);
  const cfg = getSiteConfig();
  const source = noteDoc(slug) ?? "";
  const first =
    source.split(/\n{2,}/).find((para) => !/^#/.test(para.trim()) && !/^```/.test(para.trim()) && para.trim().length > 12) ?? "";
  const description = stripMarkdown(first).slice(0, 96) || cfg.site.description;
  return pageMetadata({
    title: `${ch ? ch.label : slug} — ${cfg.site.title}`,
    description,
    path: `/notes/${slug}/`,
  });
}

export default async function Chapter({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ch = chapterBySlug(slug);
  if (!ch) notFound();
  const cfg = getSiteConfig();
  const Icon = ICONS[slug] || Layers;
  const source = noteDoc(slug);

  if (!source) {
    return (
      <div className="notes-page">
        <SiteHeaderServer />
        <NotesMobileBar written={writtenSlugs()} />
        <Sidebar written={writtenSlugs()} />
        <main className="main">
          <div className="wrap">
            <header className="hero hero-sky hero-dissolve">
              <HeroSky chapter={slug} dissolve />
              <div className="hero-inner">
                <Icon size={44} strokeWidth={1.5} />
                <h1>{ch.label}</h1>
              </div>
            </header>
            <div className="empty-body">
              <p style={{ margin: 0 }}>这章还没写完，主要是因为还没怎么写。</p>
              <UrgeButton />
            </div>
          </div>
        </main>
      </div>
    );
  }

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
              <HeroSky chapter={slug} />
              <div className="hero-inner">
                <Icon size={50} strokeWidth={1.5} />
                <h1>{ch.label}</h1>
              </div>
            </header>
            <article className="prose">
              <MDXContent components={mdxComponents} />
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
