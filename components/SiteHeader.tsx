"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Globe, Search } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { searchDocs, KIND_LABEL, type SearchDoc } from "@/lib/search";

export type HeaderNavItem = { text: string; href: string };

export default function SiteHeader({
  title = "Notan",
  nav = [],
  searchIndex = [],
  langSwitch = false,
}: {
  title?: string;
  nav?: HeaderNavItem[];
  searchIndex?: SearchDoc[];
  langSwitch?: boolean;
}) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [dock, setDock] = useState(false);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [activeIdx, setActiveIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setDock(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQ("");
        setActiveIdx(-1);
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const results = useMemo(() => searchDocs(searchIndex, q).slice(0, 8), [searchIndex, q]);

  const closeSearch = () => {
    setOpen(false);
    setQ("");
    setActiveIdx(-1);
  };

  const goSearchPage = () => {
    const term = q.trim();
    if (!term) return;
    router.push(`/search/?q=${encodeURIComponent(term)}`);
    closeSearch();
  };

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      closeSearch();
      inputRef.current?.blur();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => (results.length ? Math.min(i + 1, results.length - 1) : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter") {
      if (activeIdx >= 0 && results[activeIdx]) {
        router.push(results[activeIdx].href);
        closeSearch();
      } else {
        goSearchPage();
      }
    }
  };

  const isActive = (href: string) => {
    const h = href.replace(/\/+$/, "") || "/";
    if (h === "/") return pathname === "/";
    return pathname === h || pathname.startsWith(h + "/");
  };

  return (
    <header className="site-hd" data-dock={dock && !open ? "true" : "false"} data-search={open ? "open" : undefined}>
      <div className="site-hd-in">
        <Link href="/" className="site-brand">{title}</Link>
        <nav className="site-nav" aria-label="站内">
          {nav.map((item) => (
            <Link
              key={item.href + item.text}
              href={item.href}
              className={"site-a" + (isActive(item.href) ? " on" : "")}
            >
              {item.text}
            </Link>
          ))}
        </nav>
        <div className="site-tools">
          <div className={"site-search" + (open ? " open" : "")} ref={searchRef}>
            <input
              ref={inputRef}
              className="site-search-input"
              type="search"
              placeholder="搜索笔记、博客、絮语"
              aria-label="搜索"
              value={q}
              tabIndex={open ? 0 : -1}
              onChange={(e) => { setQ(e.target.value); setActiveIdx(-1); }}
              onKeyDown={onInputKey}
            />
            <button
              type="button"
              className="site-search-btn"
              aria-label={open ? "关闭搜索" : "搜索"}
              aria-expanded={open}
              onClick={() => {
                if (open) closeSearch();
                else setOpen(true);
              }}
            >
              <Search size={16} strokeWidth={1.7} />
            </button>
            {open && q.trim() && (
              <div className="site-search-pop" role="listbox" aria-label="搜索结果">
                {results.length ? (
                  results.map((h, i) => (
                    <Link
                      key={h.kind + h.href}
                      href={h.href}
                      className={"site-search-hit" + (i === activeIdx ? " on" : "")}
                      role="option"
                      aria-selected={i === activeIdx}
                      onMouseEnter={() => setActiveIdx(i)}
                      onClick={() => closeSearch()}
                    >
                      <span className="site-search-kind">{KIND_LABEL[h.kind]}</span>
                      <span className="site-search-body">
                        <span className="site-search-title">{h.title}</span>
                        {h.detail && <span className="site-search-detail">{h.detail}</span>}
                      </span>
                    </Link>
                  ))
                ) : (
                  <div className="site-search-empty">没有找到「{q.trim()}」相关内容</div>
                )}
                {results.length > 0 && (
                  <button type="button" className="site-search-all" onClick={goSearchPage}>
                    查看全部结果 ↵
                  </button>
                )}
              </div>
            )}
          </div>
          {langSwitch && (
            <button type="button" className="site-lang" aria-label="语言: 中文" title="语言">
              <Globe size={15} strokeWidth={1.6} />
              <span>中文</span>
            </button>
          )}
          <ThemeToggle className="site-theme" />
        </div>
      </div>
    </header>
  );
}
