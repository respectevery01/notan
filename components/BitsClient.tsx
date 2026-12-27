"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

export type BitRow = { id: string; date: string; text: string; md: string };

export default function BitsClient({ bits, years }: { bits: BitRow[]; years: string[] }) {
  const [active, setActive] = useState("all");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [thumb, setThumb] = useState<{ x: number; w: number } | null>(null);

  const tabs = useMemo(
    () => [
      { key: "all", label: "全部" },
      ...years.map((y) => ({ key: y, label: y })),
      { key: "older", label: "更早" },
    ],
    [years],
  );

  const measure = useCallback(() => {
    const el = tabRefs.current[active];
    if (!el) return;
    setThumb({ x: el.offsetLeft, w: el.offsetWidth });
  }, [active]);

  useLayoutEffect(() => {
    measure();
  }, [measure, tabs.length]);

  useEffect(() => {
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => window.removeEventListener("resize", onResize);
  }, [measure]);

  const shown = bits.filter((b) => {
    if (active === "all") return true;
    const y = b.date.slice(0, 4);
    if (active === "older") return !years.includes(y);
    return y === active;
  });

  return (
    <>
      <div className="bits-filter" role="tablist" aria-label="按年份筛选">
        <span
          className="bits-thumb"
          aria-hidden="true"
          style={thumb ? { transform: `translateX(${thumb.x}px)`, width: thumb.w } : { opacity: 0 }}
        />
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={active === t.key}
            className="bits-tab"
            ref={(el) => {
              tabRefs.current[t.key] = el;
            }}
            onClick={() => setActive(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="bits-list">
        {shown.map((b) => (
          <article key={b.id} className="bit">
            <time className="bit-date" dateTime={b.date}>{b.md}</time>
            <p className="bit-text">{b.text}</p>
          </article>
        ))}
        {shown.length === 0 && <p className="bits-empty">这段时间还没有絮语。</p>}
      </div>
    </>
  );
}
