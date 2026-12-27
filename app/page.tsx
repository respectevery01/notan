import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Ellipsis } from "lucide-react";
import SiteHeaderServer from "../components/SiteHeaderServer";
import SiteFooter from "../components/SiteFooter";
import SocialIcon from "../components/SocialIcon";
import RandomChapter from "../components/RandomChapter";
import GithubActivity from "../components/GithubActivity";
import Weather from "../components/Weather";
import LocationMap from "../components/LocationMap";
import { getSiteConfig } from "../lib/siteConfig";
import { pageMetadata } from "../lib/seo";
import { CHAPTERS } from "../lib/chapters";
import { noteDoc, noteDocMtime, writtenSlugs } from "../lib/noteDocs";
import { POSTS, byDateDesc, stripMarkdown } from "../lib/posts";
import { bitsByDateDesc } from "../lib/bits";
import { getPlace } from "../lib/place";

const ICON_FOR = (href: string, icon?: string) => {
  if (icon) return icon;
  if (/github\.com/.test(href)) return "github";
  if (/x\.com|twitter\.com/.test(href)) return "x";
  if (/rss\.xml/.test(href)) return "rss";
  if (/^mailto:/.test(href)) return "mail";
  return "link";
};

export function generateMetadata(): Metadata {
  const cfg = getSiteConfig();
  return pageMetadata({
    title: `${cfg.home.title} — ${cfg.site.title}`,
    description: cfg.home.bio.join(" "),
    path: "/",
  });
}

export default function Home() {
  const cfg = getSiteConfig();
  const { title, now, bio, journey, about, shelf, links } = cfg.home;
  const place = getPlace();
  const allBits = bitsByDateDesc();
  const latestPost = [...POSTS].sort(byDateDesc)[0];
  const latestBit = allBits[0];
  const writtenSet = new Set(writtenSlugs());
  const writtenChapters = CHAPTERS.filter((c) => c.slug && noteDoc(c.slug)).map((c) => ({
    slug: c.slug,
    label: c.label,
  }));

  // stats
  const chapterChars = CHAPTERS.filter((c) => c.slug).reduce(
    (n, c) => n + stripMarkdown(noteDoc(c.slug) ?? "").length,
    0,
  );
  const helloChars = stripMarkdown(noteDoc("hello") ?? "").length;
  const words =
    POSTS.reduce((n, p) => n + p.plain.length, 0) +
    chapterChars +
    helloChars +
    allBits.reduce((n, b) => n + b.text.length, 0);
  const dates = [...POSTS.map((p) => p.date), ...allBits.map((b) => b.date)];
  for (const c of CHAPTERS) {
    if (!c.slug) continue;
    const t = noteDocMtime(c.slug);
    if (t) dates.push(t.toISOString().slice(0, 10));
  }
  const last = dates.sort().slice(-1)[0] ?? "";
  const lastLabel = last ? `${Number(last.slice(5, 7))} 月 ${Number(last.slice(8, 10))} 日` : "";

  return (
    <div className="home">
      <SiteHeaderServer />

      <main className="home-main">
        <h1 className="home-h1">{title}</h1>
        <div className="home-bio">
          {bio.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>

        {now && (
          <p className="home-now">
            <span className="home-now-dot" aria-hidden="true" />
            {now}
          </p>
        )}

        <div className="home-links">
          <Link href="/notes/" className="home-pill">
            开始阅读 <ArrowRight size={14} strokeWidth={1.8} className="home-arrow" aria-hidden="true" />
          </Link>
          <RandomChapter items={writtenChapters} />
          {links.map((l) => (
            <Link key={l.href + l.text} href={l.href} className="home-link">
              <SocialIcon name={ICON_FOR(l.href, l.icon)} size={14} className="home-ico" />
              {l.text} <ArrowUpRight size={13} strokeWidth={1.8} className="home-arrow" aria-hidden="true" />
            </Link>
          ))}
        </div>

        <p className="home-stats">
          {writtenSet.size} 章 · {POSTS.length} 篇 · {allBits.length} 条 · 约 {words.toLocaleString("zh-CN")} 字
          {lastLabel ? ` · 最近更新 ${lastLabel}` : ""}
        </p>

        <section className="home-recent" aria-label="最近更新">
          <h2 className="home-h2">最近</h2>
          <div className="home-recent-list">
            {latestPost && (
              <Link href={`/blog/${latestPost.slug}/`} className="home-recent-row">
                <span className="home-recent-kind">文章</span>
                <span className="home-recent-title">{latestPost.title}</span>
                <span className="home-recent-date">{latestPost.date.slice(5).replace("-", ".")}</span>
              </Link>
            )}
            {latestBit && (
              <Link href={`/bits/#${latestBit.id}`} className="home-recent-row">
                <span className="home-recent-kind">絮语</span>
                <span className="home-recent-title">{latestBit.text}</span>
                <span className="home-recent-date">{latestBit.date.slice(5).replace("-", ".")}</span>
              </Link>
            )}
          </div>
        </section>

        <section className="home-map" aria-label="章节地图">
          <h2 className="home-h2">章节地图</h2>
          <ol className="home-map-list">
            {CHAPTERS.map((c, i) => {
              const has = writtenSet.has(c.slug);
              return (
                <li key={c.slug + c.label}>
                  <Link
                    href={c.slug ? `/notes/${c.slug}/` : "/notes/"}
                    className={"home-map-row" + (has ? "" : " unwritten")}
                  >
                    <span className="home-map-num">{String(i + 1).padStart(2, "0")}</span>
                    <span className="home-map-dot" style={{ background: c.color }} aria-hidden="true" />
                    <span className="home-map-label">{c.label}</span>
                    <span
                      className="home-map-state"
                      aria-label={has ? "已写" : "待写"}
                      title={has ? "已写" : "待写"}
                    >
                      {has ? (
                        <Check size={13} strokeWidth={1.8} aria-hidden="true" />
                      ) : (
                        <Ellipsis size={14} strokeWidth={1.8} aria-hidden="true" />
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>

        <GithubActivity />

        {shelf.length > 0 && (
          <section className="home-shelf" aria-label="在读与在用">
            <h2 className="home-h2">
              在读 / 在用
              <Link href="/books/" className="home-shelf-link">书架 →</Link>
            </h2>
            <div className="home-shelf-body">
              {shelf.map((g) => (
                <div key={g.label} className="home-shelf-group">
                  <span className="home-shelf-label">{g.label}</span>
                  <ul className="home-shelf-items">
                    {g.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        <h2 className="home-h2">我的旅程</h2>
        <div className="home-journey">
          {journey.map((j) => (
            <div className="home-row" key={j.when + j.title}>
              <span className="home-when">{j.when}</span>
              <div className="home-what">
                <p className="home-row-title">{j.title}</p>
                <p className="home-row-place">{j.place}</p>
              </div>
            </div>
          ))}
        </div>

        {place && (
          <section className="home-place" aria-label="居住地">
            <div className="home-place-head">
              <h2 className="home-h2">居住地</h2>
              <Weather />
            </div>
            <LocationMap city={place.city} lat={place.lat} lng={place.lng} />
          </section>
        )}

        <details className="home-about">
          <summary className="home-h2">关于本站 <ChevronDown size={14} strokeWidth={1.8} className="home-about-chev" aria-hidden="true" /></summary>
          <div className="home-about-body">
            {about.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </details>
      </main>

      <SiteFooter />
    </div>
  );
}
