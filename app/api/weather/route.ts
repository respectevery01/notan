import { NextResponse } from "next/server";
import { getPlace } from "../../../lib/place";

// Current weather via Open-Meteo (free, no key).
export const dynamic = "force-dynamic";

const WMO: Record<number, { text: string; icon: string }> = {
  0: { text: "晴", icon: "sun" },
  1: { text: "晴间多云", icon: "cloud-sun" },
  2: { text: "多云", icon: "cloud-sun" },
  3: { text: "阴", icon: "cloud" },
  45: { text: "雾", icon: "cloud-fog" },
  48: { text: "冻雾", icon: "cloud-fog" },
  51: { text: "小毛毛雨", icon: "cloud-drizzle" },
  53: { text: "毛毛雨", icon: "cloud-drizzle" },
  55: { text: "大毛毛雨", icon: "cloud-drizzle" },
  56: { text: "冻毛毛雨", icon: "cloud-drizzle" },
  57: { text: "冻毛毛雨", icon: "cloud-drizzle" },
  61: { text: "小雨", icon: "cloud-rain" },
  63: { text: "中雨", icon: "cloud-rain" },
  65: { text: "大雨", icon: "cloud-rain" },
  66: { text: "冻雨", icon: "cloud-rain" },
  67: { text: "冻雨", icon: "cloud-rain" },
  71: { text: "小雪", icon: "cloud-snow" },
  73: { text: "中雪", icon: "cloud-snow" },
  75: { text: "大雪", icon: "cloud-snow" },
  77: { text: "雪粒", icon: "snowflake" },
  80: { text: "阵雨", icon: "cloud-rain" },
  81: { text: "阵雨", icon: "cloud-rain" },
  82: { text: "强阵雨", icon: "cloud-rain" },
  85: { text: "阵雪", icon: "cloud-snow" },
  86: { text: "强阵雪", icon: "cloud-snow" },
  95: { text: "雷阵雨", icon: "cloud-lightning" },
  96: { text: "雷阵雨伴冰雹", icon: "cloud-lightning" },
  99: { text: "雷暴伴冰雹", icon: "cloud-lightning" },
};

type Payload = { ok: boolean; temp: number; code: number; text: string; icon: string };
const TTL = 15 * 60 * 1000;
let cache: { at: number; key: string; data: Payload } | null = null;

export async function GET() {
  const place = getPlace();
  if (!place) return NextResponse.json({ ok: false, temp: 0, code: -1, text: "", icon: "" });
  const key = `${place.lat},${place.lng}`;
  if (cache && cache.key === key && Date.now() - cache.at < TTL) {
    return NextResponse.json(cache.data, { headers: { "Cache-Control": "public, s-maxage=900" } });
  }
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lng}&current=temperature_2m,weather_code&timezone=Asia%2FShanghai`,
      { cache: "no-store" },
    );
    const j = await res.json();
    const code = Number(j?.current?.weather_code ?? -1);
    const temp = Math.round(Number(j?.current?.temperature_2m ?? NaN));
    if (!Number.isFinite(temp)) throw new Error("bad temperature");
    const meta = WMO[code] ?? { text: "未知", icon: "cloud" };
    const data: Payload = { ok: true, temp, code, text: meta.text, icon: meta.icon };
    cache = { at: Date.now(), key, data };
    return NextResponse.json(data, { headers: { "Cache-Control": "public, s-maxage=900" } });
  } catch {
    if (cache && cache.key === key) return NextResponse.json(cache.data, { headers: { "Cache-Control": "public, s-maxage=300" } });
    return NextResponse.json({ ok: false, temp: 0, code: -1, text: "", icon: "" });
  }
}
