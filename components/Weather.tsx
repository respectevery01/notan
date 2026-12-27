"use client";

import { useEffect, useState } from "react";
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Snowflake, Sun } from "lucide-react";

const ICONS: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>> = {
  sun: Sun,
  "cloud-sun": CloudSun,
  cloud: Cloud,
  "cloud-fog": CloudFog,
  "cloud-drizzle": CloudDrizzle,
  "cloud-rain": CloudRain,
  "cloud-snow": CloudSnow,
  snowflake: Snowflake,
  "cloud-lightning": CloudLightning,
};

type W = { ok: boolean; temp: number; text: string; icon: string };

export default function Weather() {
  const [w, setW] = useState<W | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/weather/", { cache: "no-cache" })
      .then((r) => r.json())
      .then((j) => {
        if (alive && j?.ok) setW(j);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (!w) return null;
  const Icon = ICONS[w.icon] ?? Cloud;
  return (
    <span className="weather" aria-label={`当前天气：${w.text} ${w.temp} 度`}>
      <Icon size={15} strokeWidth={1.6} className="weather-ic" aria-hidden="true" />
      <span className="weather-text">{w.text}</span>
      <span className="weather-temp">{w.temp}°</span>
    </span>
  );
}
