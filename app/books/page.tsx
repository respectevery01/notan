import type { Metadata } from "next";
import SiteHeaderServer from "../../components/SiteHeaderServer";
import SiteFooter from "../../components/SiteFooter";
import { getSiteConfig } from "../../lib/siteConfig";
import { pageMetadata } from "../../lib/seo";
import { CHAPTERS } from "../../lib/chapters";

const GROUPS: { key: "reading" | "read" | "want"; label: string }[] = [
  { key: "reading", label: "在读" },
  { key: "read", label: "读过" },
  { key: "want", label: "想读" },
];

export function generateMetadata(): Metadata {
  const cfg = getSiteConfig();
  return pageMetadata({
    title: `书架 — ${cfg.site.title}`,
    description: "正在读、读过与想读的书。",
    path: "/books/",
  });
}

export default function BooksPage() {
  const cfg = getSiteConfig();
  const books = cfg.books;
  const palette = CHAPTERS.map((c) => c.color);
  const favorites = books.filter((b) => b.favorite);
  return (
    <>
      <SiteHeaderServer />
      <main className="books-main">
        <h1 className="books-h1">书架</h1>
        <p className="books-lede">读过的，正在读的，和想读的。</p>

        {favorites.length > 0 && (
          <section className="books-fav" aria-label="最喜欢的书">
            <h2 className="books-group-title"><span className="books-fav-mark">最喜欢的书</span></h2>
            {favorites.map((b) => {
              const color = palette[(books.indexOf(b) + 1) % palette.length];
              const body = (
                <>
                  <div className="book-cover books-fav-cover" style={{ "--bc": color } as React.CSSProperties}>
                    {b.cover ? (
                      <img className="book-cover-img" src={b.cover} alt="" loading="lazy" />
                    ) : (
                      <>
                        <span className="book-title">{b.title}</span>
                        <span className="book-author">{b.author}</span>
                      </>
                    )}
                  </div>
                  <div className="books-fav-info">
                    <h3 className="books-fav-title">{b.title}</h3>
                    <p className="books-fav-author">
                      {b.author}
                      {b.year ? ` · ${b.year}` : ""}
                    </p>
                    {b.note && <p className="books-fav-note">{b.note}</p>}
                  </div>
                </>
              );
              return b.link ? (
                <a key={b.title} className="books-fav-card" href={b.link} target="_blank" rel="noopener noreferrer">
                  {body}
                </a>
              ) : (
                <div key={b.title} className="books-fav-card">{body}</div>
              );
            })}
          </section>
        )}

        {GROUPS.map((g) => {
          const list = books.filter((b) => b.status === g.key && !b.favorite);
          if (!list.length) return null;
          return (
            <section key={g.key} className="books-group" aria-label={g.label}>
              <h2 className="books-group-title">{g.label}</h2>
              <div className="books-grid">
                {list.map((b, i) => {
                  const color = palette[(books.indexOf(b) + 1) % palette.length];
                  const inner = (
                    <>
                      <div className="book-cover" style={{ "--bc": color } as React.CSSProperties}>
                        {b.cover ? (
                          <img className="book-cover-img" src={b.cover} alt="" loading="lazy" />
                        ) : (
                          <>
                            <span className="book-title">{b.title}</span>
                            <span className="book-author">{b.author}{b.year ? ` · ${b.year}` : ""}</span>
                          </>
                        )}
                      </div>
                      {b.note && <p className="book-note">{b.note}</p>}
                    </>
                  );
                  return b.link ? (
                    <a
                      key={b.title}
                      className="book"
                      href={b.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {inner}
                    </a>
                  ) : (
                    <div key={b.title} className="book">
                      {inner}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </main>
      <SiteFooter />
    </>
  );
}
