"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import { ChevronDown, Globe, Smile } from "lucide-react";
import { CHAPTERS } from "@/lib/chapters";
import { CHAPTER_ICONS } from "@/lib/chapterIcons";
import ThemeToggle from "./ThemeToggle";

type Sec = { id: string; text: string };

export default function NotesMobileBar({ sections = [], written = [] }: { sections?: Sec[]; written?: string[] }) {
  const pathname = usePathname() || "/notes/";
  const [open, setOpen] = useState(false);
  const m = pathname.match(/^\/notes\/([^/]+)/);
  const slug = m ? m[1] : "";
  const current = CHAPTERS.find((c) => c.slug === slug) || CHAPTERS[0];
  const writtenSet = new Set(written);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const icon = (c: (typeof CHAPTERS)[number]) => {
    const Icon = CHAPTER_ICONS[c.slug] ?? Smile;
    return <Icon size={14} strokeWidth={1.6} aria-hidden="true" />;
  };

  return (
    <>
      <aside className="notes-mbar">
        <button
          type="button"
          className={"notes-mchip" + (open ? " open" : "")}
          aria-expanded={open}
          aria-label={`目录: ${current.label}`}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="notes-mico" style={{ "--ch": current.color } as React.CSSProperties}>
            {icon(current)}
          </span>
          <span className="notes-mlabel">{current.label}</span>
          <ChevronDown size={13} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <div className="notes-mactions">
          <button type="button" className="notes-mbtn" aria-label="语言: 中文" title="语言">
            <Globe size={16} strokeWidth={1.6} />
          </button>
          <ThemeToggle className="notes-mbtn notes-mtheme" />
        </div>
      </aside>

      {open && (
        <div className="notes-msheet-bg" onClick={() => setOpen(false)}>
          <div
            className="notes-msheet"
            role="dialog"
            aria-modal="true"
            aria-label="目录"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="notes-msheet-scroll">
              {CHAPTERS.map((c) => {
                const on = c.slug === slug;
                return (
                  <Fragment key={c.slug}>
                    <Link
                      href={c.slug ? `/notes/${c.slug}/` : "/notes/"}
                      className={
                        "notes-mitem" + (on ? " on" : "") + (writtenSet.has(c.slug) ? " written" : "")
                      }
                    >
                      <span className="notes-mico" style={{ "--ch": c.color } as React.CSSProperties} aria-hidden="true">
                        {icon(c)}
                      </span>
                      <span>{c.label}</span>
                    </Link>
                    {on && sections.length > 0 && sections.map((sec) => (
                      <a key={sec.id} className="notes-msec" href={`#${sec.id}`} onClick={() => setOpen(false)}>
                        {sec.text}
                      </a>
                    ))}
                  </Fragment>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
