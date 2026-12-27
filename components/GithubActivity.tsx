"use client";

import { useEffect, useState } from "react";

type Day = { date: string; level: number };

export default function GithubActivity() {
  const [data, setData] = useState<{ total: number; days: Day[] } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = (attempt: number) => {
      fetch("/api/contributions/", { cache: "no-cache" })
        .then((r) => r.json())
        .then((j) => {
          if (!alive) return;
          if (j?.ok && Array.isArray(j.days) && j.days.length) setData(j);
          else if (attempt < 2) setTimeout(() => alive && load(attempt + 1), 1500);
          else setFailed(true);
        })
        .catch(() => {
          if (!alive) return;
          if (attempt < 2) setTimeout(() => alive && load(attempt + 1), 1500);
          else setFailed(true);
        });
    };
    load(0);
    return () => {
      alive = false;
    };
  }, []);

  if (failed) return null;
  if (!data) return <div className="gh-card gh-loading" aria-hidden="true" />;

  return (
    <section className="gh-card" aria-label="GitHub 活跃度">
      <div className="gh-head">
        <h2 className="home-h2">GitHub 活跃度</h2>
        <span className="gh-total">{data.total.toLocaleString("en-US")} contributions · 近一年</span>
      </div>
      <div className="gh-grid" role="img" aria-label={`GitHub 近一年 ${data.total} 次贡献`}>
        {data.days.map((d) => (
          <span key={d.date} className={`gh-cell l${d.level}`} title={`${d.date} · level ${d.level}`} />
        ))}
      </div>
      <div className="gh-legend" aria-hidden="true">
        <span>少</span>
        <span className="gh-cell l1" />
        <span className="gh-cell l2" />
        <span className="gh-cell l3" />
        <span className="gh-cell l4" />
        <span>多</span>
      </div>
    </section>
  );
}
