import fs from "node:fs";
import path from "node:path";
import { ArrowUpRight } from "lucide-react";
import SiteHeaderServer from "../../components/SiteHeaderServer";
import SiteFooter from "../../components/SiteFooter";
import { getSiteConfig } from "../../lib/siteConfig";
import { pageMetadata } from "../../lib/seo";

export function generateMetadata() {
  const cfg = getSiteConfig();
  return pageMetadata({
    title: `友链 — ${cfg.site.title}`,
    description: "友谊地久天长。",
    path: "/friends/",
  });
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
};

/** Local favicon saved by scripts/fetch-favicons.mjs, if present. */
function faviconFor(url: string): string | null {
  const host = hostOf(url);
  if (!host) return null;
  const p = path.join(process.cwd(), "public", "friends", `${host}.png`);
  return fs.existsSync(p) ? `/friends/${host}.png` : null;
}

function shotFor(url: string): string | null {
  const host = hostOf(url);
  if (!host) return null;
  const p = path.join(process.cwd(), "public", "friends", `${host}-shot.jpg`);
  return fs.existsSync(p) ? `/friends/${host}-shot.jpg` : null;
}

export default function FriendsPage() {
  const cfg = getSiteConfig();
  const friends = cfg.friends;
  const initial = (name: string) => Array.from(name.trim())[0] ?? "?";
  return (
    <>
      <SiteHeaderServer />
      <main className="friends-main">
        <h1 className="friends-h1">友链</h1>
        <p className="friends-lede">友谊地久天长。</p>
        {friends.length === 0 ? (
          <p className="friends-empty">还没有友链。</p>
        ) : (
          <ul className="friends-list">
            {friends.map((f) => {
              const avatar = f.avatar ?? faviconFor(f.url);
              const shot = shotFor(f.url);
              return (
              <li key={f.url + f.name} className="friend-item">
                <a className="friend" href={f.url} target="_blank" rel="noopener noreferrer">
                  {avatar ? (
                    <img className="friend-avatar" src={avatar} alt="" width={22} height={22} loading="lazy" />
                  ) : (
                    <span className="friend-avatar friend-initial" aria-hidden="true">{initial(f.name)}</span>
                  )}
                  <span className="friend-name">{f.name}</span>
                  {f.desc && <span className="friend-desc">{f.desc}</span>}
                  <ArrowUpRight size={12} strokeWidth={1.7} className="friend-arrow" aria-hidden="true" />
                </a>
                {shot && (
                  <span className="friend-card" aria-hidden="true">
                    <img className="friend-card-shot" src={shot} alt="" width={320} height={200} loading="lazy" />
                    <span className="friend-card-meta">
                      <span className="friend-card-name">{f.name}</span>
                      <span className="friend-card-host">{hostOf(f.url)}</span>
                    </span>
                  </span>
                )}
              </li>
              );
            })}
          </ul>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
