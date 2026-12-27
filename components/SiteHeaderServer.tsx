import { getSiteConfig } from "@/lib/siteConfig";
import { buildSearchIndex } from "@/lib/searchIndex";
import SiteHeader from "./SiteHeader";

export default function SiteHeaderServer() {
  const cfg = getSiteConfig();
  return <SiteHeader title={cfg.site.title} nav={cfg.nav} searchIndex={buildSearchIndex()} langSwitch={cfg.site.langSwitch} />;
}
