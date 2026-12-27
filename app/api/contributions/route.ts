import { NextResponse } from "next/server";

// GitHub contribution calendar.
// Primary: github-contributions-api.jogruber.de (public mirror, reachable where github.com is blocked).
// Fallback: scrape the public contributions page (no token).
const USER = process.env.GITHUB_USERNAME || "octocat";

export const dynamic = "force-dynamic";

type Payload = { ok: boolean; total: number; days: { date: string; level: number }[] };
const TTL = 6 * 60 * 60 * 1000;
let cache: { at: number; data: Payload } | null = null;

async function fromMirror(): Promise<Payload | null> {
  const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`, {
    cache: "no-store",
    headers: { "User-Agent": "Mozilla/5.0 (compatible; NotanSite/1.0)" },
  });
  if (!res.ok) return null;
  const j = await res.json();
  const list = Array.isArray(j?.contributions) ? j.contributions : [];
  const days: { date: string; level: number }[] = list
    .filter((c: { date?: string }) => typeof c?.date === "string")
    .map((c: { date: string; level: number | string }) => ({ date: c.date, level: Number(c.level) || 0 }));
  if (!days.length) return null;
  days.sort((a, b) => (a.date < b.date ? -1 : 1));
  const total = Number(j?.total?.lastYear) || days.reduce((n, d) => n + d.level, 0);
  return { ok: true, total, days };
}

async function fromPage(): Promise<Payload | null> {
  const res = await fetch(`https://github.com/users/${USER}/contributions`, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; NotanSite/1.0)", Accept: "text/html" },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const html = await res.text();
  const days: { date: string; level: number }[] = [];
  const re = /<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="(\d)"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) days.push({ date: m[1], level: Number(m[2]) });
  if (!days.length) return null;
  const totalMatch = html.match(/([\d,]+)\s*\n?\s*contributions/);
  const total = totalMatch ? Number(totalMatch[1].replace(/,/g, "")) : days.reduce((n, d) => n + d.level, 0);
  days.sort((a, b) => (a.date < b.date ? -1 : 1));
  return { ok: true, total, days };
}

export async function GET() {
  if (cache && Date.now() - cache.at < TTL) {
    return NextResponse.json(cache.data, {
      headers: { "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=600" },
    });
  }
  let data: Payload | null = null;
  try {
    data = await fromMirror();
  } catch {}
  if (!data) {
    try {
      data = await fromPage();
    } catch {}
  }
  if (data) {
    cache = { at: Date.now(), data };
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=600" },
    });
  }
  if (cache) return NextResponse.json(cache.data, { headers: { "Cache-Control": "public, s-maxage=600" } });
  return NextResponse.json({ ok: false, days: [], total: 0 });
}
