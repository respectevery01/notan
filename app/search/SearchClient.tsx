"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { searchDocs, KIND_LABEL, type SearchDoc } from "@/lib/search";

export default function SearchClient({ docs }: { docs: SearchDoc[] }) {
  const sp = useSearchParams();
  const initial = sp.get("q") ?? "";
  const [q, setQ] = useState(initial);
  const results = useMemo(() => searchDocs(docs, q), [docs, q]);

  return (
    <div className="search-page">
      <h1 className="search-h1">搜索</h1>
      <input
        className="search-input"
        type="search"
        autoFocus
        placeholder="搜索笔记、博客、絮语"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="搜索"
      />
      {q.trim() ? (
        results.length ? (
          <>
            <p className="search-count">找到 {results.length} 条结果</p>
            <div className="search-results">
              {results.map((h) => (
                <Link key={h.kind + h.href} href={h.href} className="search-hit">
                  <span className="search-kind">{KIND_LABEL[h.kind]}</span>
                  <span className="search-body">
                    <span className="search-title">{h.title}</span>
                    {h.detail && <span className="search-detail">{h.detail}</span>}
                  </span>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <p className="search-empty">没有找到「{q.trim()}」相关内容。</p>
        )
      ) : (
        <p className="search-empty">输入关键词开始搜索。</p>
      )}
    </div>
  );
}
