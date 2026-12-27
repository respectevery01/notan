import type { MetadataRoute } from "next";
import { getSiteConfig } from "../lib/siteConfig";

export default function manifest(): MetadataRoute.Manifest {
  const cfg = getSiteConfig();
  return {
    name: cfg.site.title,
    short_name: cfg.site.title,
    description: cfg.site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#f7f6f2",
    theme_color: "#161514",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
