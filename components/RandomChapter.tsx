"use client";

import { useRouter } from "next/navigation";
import { Shuffle } from "lucide-react";

export default function RandomChapter({
  items,
}: {
  items: { slug: string; label: string }[];
}) {
  const router = useRouter();
  if (!items.length) return null;
  return (
    <button
      type="button"
      className="home-link home-random"
      onClick={() => {
        const pick = items[Math.floor(Math.random() * items.length)];
        router.push(`/notes/${pick.slug}/`);
      }}
    >
      <Shuffle size={13} strokeWidth={1.8} className="home-ico" aria-hidden="true" />
      随机读一章
    </button>
  );
}
