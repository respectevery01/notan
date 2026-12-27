"use client";
import { useEffect, useRef, useState } from "react";

export type TocItem = { id: string; text: string; h3?: boolean };

export default function TocTicks({ items, gap = 26, edge = 70 }: { items: TocItem[]; gap?: number; edge?: number }) {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const [ind, setInd] = useState({ top: 0, height: 30 });
  const [x, setX] = useState<number | null>(null);
  const [covered, setCovered] = useState(false);

  /* hide the ticks while the chapter hero is in view — they would sit on top of the cover */
  useEffect(() => {
    const hero = document.querySelector(".hero") as HTMLElement | null;
    if (!hero || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setCovered(entries[entries.length - 1].isIntersecting),
      { threshold: 0 }
    );
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  /* keep the ticks right next to the article column instead of the viewport edge */
  useEffect(() => {
    const measure = () => {
      const el = document.querySelector("article.prose, .blog-post") as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width < 10) return;
      let maxRight = r.right;
      for (const child of Array.from(el.children)) {
        const cs = getComputedStyle(child);
        if (cs.position === "fixed" || cs.position === "absolute") continue;
        const cr = child.getBoundingClientRect();
        if (cr.width > 0 && cr.right > maxRight) maxRight = cr.right;
      }
      const left = Math.min(window.innerWidth - edge, Math.round(maxRight + gap));
      setX(left);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [gap, edge]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY + 140;
      let idx = 0;
      items.forEach((it, i) => {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top + window.scrollY <= y) idx = i;
      });
      setActive(idx);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [items]);

  const place = (i: number) => {
    const li = listRef.current?.children[i] as HTMLElement | undefined;
    if (!li) return;
    setInd({ top: li.offsetTop, height: li.offsetHeight });
  };

  useEffect(() => { place(hovered ?? active); }, [hovered, active]);

  const go = (i: number) => {
    const el = document.getElementById(items[i].id);
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 24, behavior: "smooth" });
  };

  return (
    <nav className="toc-ticks" aria-label="目录" data-covered={covered ? "true" : "false"} onMouseLeave={() => setHovered(null)}
      style={x !== null ? { left: x, right: "auto" } : undefined}>
      {items.map((it, i) => (
        <a key={it.id} href={"#" + it.id} className={"toc-tick" + (it.h3 ? " is-h3" : "") + (active === i ? " active" : "")}
          title={it.text} aria-label={it.text}
          onMouseEnter={() => { place(i); setHovered(i); }}
          onClick={(e) => { e.preventDefault(); go(i); }} />
      ))}
      <div className="toc-pop">
        <div className="toc-pop-card" style={{ position: "relative" }}>
          {hovered !== null && (
            <div aria-hidden="true" style={{ position: "absolute", left: 8, right: 8, top: 8 + ind.top, height: ind.height, borderRadius: 8, background: "var(--chip)", transition: "top .18s var(--ease-snappy), height .18s var(--ease-snappy)", pointerEvents: "none" }} />
          )}
          <ol className="toc-pop-list" ref={listRef} style={{ position: "relative", zIndex: 1 }}>
            {items.map((it, i) => (
              <li key={it.id} style={it.h3 ? { paddingLeft: 22 } : undefined}>
                <a href={"#" + it.id} className={active === i ? "active" : ""} onClick={(e) => { e.preventDefault(); go(i); }}
                  onMouseEnter={() => { place(i); setHovered(i); }}>{it.text}</a>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </nav>
  );
}
