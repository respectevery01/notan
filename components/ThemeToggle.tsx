"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Sun, Moon } from "lucide-react";

type VTDocument = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void>;
    finished: Promise<void> };
};

export default function ThemeToggle({ className }: { className?: string }) {
  const [dark, setDark] = useState(false);
  const seq = useRef(0);
  const clearTimer = useRef<number | null>(null);

  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = !dark;
    const root = document.documentElement;
    const apply = () => {
      setDark(next);
      if (next) root.dataset.theme = "dark";
      else delete root.dataset.theme;
      try {
        localStorage.setItem("cuvii-theme", next ? "dark" : "light");
      } catch {}
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const doc = document as VTDocument;
    if (!doc.startViewTransition || reduce) {
      apply();
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2;
    const y = e.clientY || rect.top + rect.height / 2;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    // each transition gets its own token so a late cleanup from an older one can't
    // strip data-vt while a newer transition is still running (rapid clicks)
    const token = String(++seq.current);
    if (clearTimer.current) {
      window.clearTimeout(clearTimer.current);
      clearTimer.current = null;
    }
    root.dataset.vt = next ? "to-dark" : "to-light";
    root.dataset.vtToken = token;

    const vt = doc.startViewTransition(() => {
      flushSync(apply);
    });

    let clipAnim: Animation | null = null;
    vt.ready
      .then(() => {
        if (root.dataset.vtToken !== token) return;
        clipAnim = root.animate(
          {
            clipPath: next
              ? [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`]
              : [`circle(${r}px at ${x}px ${y}px)`, `circle(0px at ${x}px ${y}px)`],
          },
          {
            duration: 600,
            easing: "cubic-bezier(.4, 0, .2, 1)",
            fill: "both",
            pseudoElement: next ? "::view-transition-new(root)" : "::view-transition-old(root)",
          },
        );
      })
      .catch(() => {});

    vt.finished
      .catch(() => {})
      .finally(() => {
        // drop the finished clip animation: with fill:"both" it would otherwise
        // linger and re-apply to the next transition's pseudo element
        clipAnim?.cancel();
        // a newer transition owns data-vt now — don't touch its cleanup timer
        if (root.dataset.vtToken !== token) return;
        // keep transitions suppressed a bit longer so hover/styles settle first
        if (clearTimer.current) window.clearTimeout(clearTimer.current);
        clearTimer.current = window.setTimeout(() => {
          if (root.dataset.vtToken !== token) return;
          delete root.dataset.vt;
          delete root.dataset.vtToken;
          clearTimer.current = null;
        }, 350);
      });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className={"theme-btn " + (className || "")}
      aria-label={dark ? "浅色模式" : "深色模式"}
      title={dark ? "浅色模式" : "深色模式"}
    >
      <span className="tb-ic tb-a">{dark ? <Moon size={15} strokeWidth={1.6} fill="currentColor" /> : <Sun size={15} strokeWidth={1.6} fill="currentColor" />}</span>
      <span className="tb-ic tb-b">{dark ? <Sun size={15} strokeWidth={1.6} fill="currentColor" /> : <Moon size={15} strokeWidth={1.6} fill="currentColor" />}</span>
    </button>
  );
}
