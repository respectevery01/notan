import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q) return NextResponse.json({ ok: false, error: "missing q" });
  try {
    const r = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=zh&format=json`,
      { cache: "no-store" },
    );
    const j = await r.json();
    const hit = j?.results?.[0];
    if (!hit) return NextResponse.json({ ok: false, error: "没有找到这个地点" });
    return NextResponse.json({ ok: true, name: hit.name, lat: hit.latitude, lng: hit.longitude });
  } catch {
    return NextResponse.json({ ok: false, error: "查询失败" });
  }
}
