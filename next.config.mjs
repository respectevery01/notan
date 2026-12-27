import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";

// Small runtime bootstrap for serverless targets (Cloudflare Workers) where
// there is no filesystem: place + beian are read from YAML / content/*.json
// at build time and inlined via process.env.NOTAN_BOOT.
function readBoot() {
  try {
    const root = process.cwd();
    const raw = parse(fs.readFileSync(path.join(root, "site.config.yaml"), "utf8")) ?? {};
    let place = raw.home?.place ?? null;
    try {
      const p = JSON.parse(fs.readFileSync(path.join(root, "content", "place.json"), "utf8"));
      if (p && typeof p.city === "string" && Number.isFinite(p.lat) && Number.isFinite(p.lng)) place = p;
    } catch {}
    let beian = raw.footer?.beian ?? {};
    try {
      const b = JSON.parse(fs.readFileSync(path.join(root, "content", "beian.json"), "utf8"));
      if (b && typeof b === "object") beian = b;
    } catch {}
    return { place, beian };
  } catch {
    return {};
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  trailingSlash: true,
  env: { NOTAN_BOOT: JSON.stringify(readBoot()) },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/notes/zh", destination: "/notes", permanent: true },
      { source: "/notes/zh/:path*", destination: "/notes/:path*", permanent: true },
    ];
  },
};
export default nextConfig;
