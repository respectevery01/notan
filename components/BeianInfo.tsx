"use client";

import { useEffect, useState } from "react";
import type { Beian } from "../lib/siteConfig";

const ICP_DEFAULT = "https://beian.miit.gov.cn/";

export default function BeianInfo({ initial }: { initial?: Beian }) {
  const [b, setB] = useState<Beian>(initial ?? {});

  useEffect(() => {
    let alive = true;
    fetch("/api/beian/", { cache: "no-cache" })
      .then((r) => r.json())
      .then((j) => {
        if (alive && j?.ok) setB(j.beian ?? {});
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      {b.icp?.text && (
        <a href={b.icp.href || ICP_DEFAULT} target="_blank" rel="noopener noreferrer">
          {b.icp.text}
        </a>
      )}
      {b.mps?.text && (
        <a href={b.mps.href} target="_blank" rel="noopener noreferrer">
          <img className="beian-ic" src="/beian-gongan.png" alt="" width={14} height={14} loading="lazy" />
          {b.mps.text}
        </a>
      )}
    </>
  );
}
