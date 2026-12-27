import fs from "node:fs";
import path from "node:path";
import { getSiteConfig } from "./siteConfig";

export type Place = { city: string; lat: number; lng: number };

const overrideFile = path.join(process.cwd(), "content", "place.json");

/** Runtime override written from /admin (content/place.json). */
export function readPlaceOverride(): Place | null {
  try {
    const j = JSON.parse(fs.readFileSync(overrideFile, "utf8"));
    if (!j || typeof j.city !== "string" || typeof j.lat !== "number" || typeof j.lng !== "number") return null;
    if (!Number.isFinite(j.lat) || !Number.isFinite(j.lng)) return null;
    return { city: j.city.trim(), lat: j.lat, lng: j.lng };
  } catch {
    return null;
  }
}

function bootPlace(): Place | undefined {
  try {
    const p = JSON.parse(process.env.NOTAN_BOOT || "{}")?.place;
    if (p && typeof p.city === "string" && typeof p.lat === "number" && typeof p.lng === "number") {
      return { city: p.city.trim(), lat: p.lat, lng: p.lng };
    }
  } catch {}
  return undefined;
}

export function getPlace(): Place | undefined {
  return readPlaceOverride() ?? bootPlace() ?? getSiteConfig().home.place;
}

export function writePlace(p: Place): void {
  fs.writeFileSync(overrideFile, JSON.stringify(p, null, 2) + "\n", "utf8");
}
