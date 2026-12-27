import { Suspense } from "react";
import SiteHeaderServer from "../../components/SiteHeaderServer";
import SearchClient from "./SearchClient";
import { getSiteConfig } from "../../lib/siteConfig";
import { buildSearchIndex } from "../../lib/searchIndex";

export function generateMetadata() {
  return {
    title: `搜索 — ${getSiteConfig().site.title}`,
    robots: { index: false, follow: false },
  };
}

export default function SearchPage() {
  return (
    <>
      <SiteHeaderServer />
      <main className="search-main">
        <Suspense fallback={null}>
          <SearchClient docs={buildSearchIndex()} />
        </Suspense>
      </main>
    </>
  );
}
