"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Smile } from "lucide-react";
import { CHAPTERS } from "@/lib/chapters";
import { CHAPTER_ICONS } from "@/lib/chapterIcons";

export default function Sidebar({ written = [] }: { written?: string[] }) {
  const pathname = usePathname() || "";
  const writtenSet = new Set(written);
  const isActive = (slug: string) => {
    if (slug === "") return pathname === "/notes/" || pathname === "/notes";
    return pathname.includes("/" + slug + "/") || pathname.endsWith("/" + slug);
  };
  const main = CHAPTERS.slice(0, 12);
  const more = CHAPTERS.slice(12);
  const link = (c: (typeof CHAPTERS)[number]) => {
    const on = isActive(c.slug);
    const Icon = CHAPTER_ICONS[c.slug] ?? Smile;
    return (
      <Link key={c.slug} href={c.slug ? `/notes/${c.slug}/` : "/notes/"}
        className={"nav-item" + (on ? " active" : "") + (writtenSet.has(c.slug) ? " written" : "")} style={{ "--ch": c.color } as React.CSSProperties}
        aria-current={on ? "page" : undefined} title={c.label}>
        <span className="nav-ico" aria-hidden="true"><Icon size={14} strokeWidth={1.6} /></span>
        <span>{c.label}</span>
      </Link>
    );
  };
  return (
    <aside className="side">
      <div className="side-top">
        <Link href="/notes/" className="brand">
          <span>Hello</span>
          <Smile size={15} strokeWidth={1.6} style={{ color: "oklch(0.74 0.16 62)" }} />
        </Link>
      </div>
      <nav className="nav" aria-label="章节">
        {main.map(link)}
        <div className="nav-gap" aria-hidden="true" />
        {more.map(link)}
      </nav>
    </aside>
  );
}
