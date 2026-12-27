"use client";
import { useState } from "react";

export type RefItem = { slug: string; title: string; href: string; host: string; };

export default function RefList({ refs }: { refs: RefItem[] }) {
  const [pop, setPop] = useState<{ slug: string; host: string; x: number; y: number } | null>(null);
  return (
    <>
      <ul className="refs">
        {refs.map((r) => (
          <li key={r.slug}>
            <a href={r.href} target="_blank" rel="noopener noreferrer"
              onMouseEnter={(e) => {
                const b = (e.currentTarget as HTMLElement).getBoundingClientRect();
                const x = Math.min(b.right + 12, window.innerWidth - 300);
                setPop({ slug: r.slug, host: r.host, x, y: b.top + b.height / 2 });
              }}
              onMouseLeave={() => setPop(null)}
              onFocus={(e) => {
                const b = (e.currentTarget as HTMLElement).getBoundingClientRect();
                setPop({ slug: r.slug, host: r.host, x: Math.min(b.right + 12, window.innerWidth - 300), y: b.top + b.height / 2 });
              }}
              onBlur={() => setPop(null)}>
              <img className="ref-fav" src={`/favicons/${r.host}.png`} width={16} height={16} alt="" loading="lazy" />
              <span className="ref-title">{r.title}</span>
            </a>
            <span className="ref-host">{r.host}</span>
          </li>
        ))}
      </ul>
      {pop && (
        <div className="ref-pop" style={{ left: pop.x, top: pop.y }} aria-hidden="true">
          <img src={`/refs/${pop.slug}.webp`} alt="" />
        </div>
      )}
    </>
  );
}
