import fs from "node:fs";
import path from "node:path";
import { getSiteConfig, type Beian, type BeianItem } from "./siteConfig";

const overrideFile = path.join(process.cwd(), "content", "beian.json");

const ICP_FALLBACK = "https://beian.miit.gov.cn/";
const mpsFallback = (digits: string) => `https://beian.gov.cn/portal/registerSystemInfo?recordcode=${digits}`;

const cleanItem = (x: unknown, fallback: (digits: string) => string): BeianItem | null => {
  if (!x || typeof x !== "object") return null;
  const t = x as { text?: unknown; href?: unknown };
  const text = typeof t.text === "string" ? t.text.trim() : "";
  if (!text) return null;
  let href = typeof t.href === "string" ? t.href.trim() : "";
  if (!href) {
    const digits = text.replace(/\D/g, "");
    if (digits) href = fallback(digits);
  }
  return { text, href };
};

/** Runtime override written from /admin (content/beian.json). */
export function readBeianOverride(): Beian | null {
  try {
    const j = JSON.parse(fs.readFileSync(overrideFile, "utf8"));
    if (!j || typeof j !== "object") return null;
    const icp = cleanItem((j as Beian).icp, () => ICP_FALLBACK);
    const mps = cleanItem((j as Beian).mps, mpsFallback);
    if (!icp && !mps) return null;
    return { ...(icp ? { icp } : {}), ...(mps ? { mps } : {}) };
  } catch {
    return null;
  }
}

function bootBeian(): Beian | null {
  try {
    const b = JSON.parse(process.env.NOTAN_BOOT || "{}")?.beian;
    if (!b || typeof b !== "object") return null;
    const out: Beian = {};
    const icp = cleanItem((b as Beian).icp, () => ICP_FALLBACK);
    const mps = cleanItem((b as Beian).mps, mpsFallback);
    if (icp) out.icp = icp;
    if (mps) out.mps = mps;
    return icp || mps ? out : null;
  } catch {
    return null;
  }
}

export function getBeian(): Beian {
  return readBeianOverride() ?? bootBeian() ?? getSiteConfig().footer.beian;
}

export function writeBeian(b: Beian): void {
  const out: Beian = {};
  const icp = cleanItem(b.icp, () => ICP_FALLBACK);
  const mps = cleanItem(b.mps, mpsFallback);
  if (icp) out.icp = icp;
  if (mps) out.mps = mps;
  fs.writeFileSync(overrideFile, JSON.stringify(out, null, 2) + "\n", "utf8");
}
