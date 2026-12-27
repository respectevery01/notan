import SiteHeaderServer from "../../components/SiteHeaderServer";
import SiteFooter from "../../components/SiteFooter";
import BitsClient from "../../components/BitsClient";
import { getSiteConfig } from "../../lib/siteConfig";
import { bitsByDateDesc, cnMonthDay } from "../../lib/bits";
import { pageMetadata } from "../../lib/seo";

export function generateMetadata() {
  const cfg = getSiteConfig();
  return pageMetadata({
    title: `絮语 — ${cfg.site.title}`,
    description: "零碎的观察与想法。",
    path: "/bits/",
  });
}

export default function BitsPage() {
  const cfg = getSiteConfig();
  const bits = bitsByDateDesc().map((b) => ({ ...b, md: cnMonthDay(b.date) }));
  const thisYear = new Date().getFullYear();
  const span = Math.max(1, cfg.bits.years);
  const years = Array.from({ length: span }, (_, i) => String(thisYear - i));
  return (
    <>
      <SiteHeaderServer />
      <main className="bits-main">
        <h1 className="bits-h1">絮语</h1>
        <p className="bits-lede">零碎的观察与想法。</p>
        <BitsClient bits={bits} years={years} />
      </main>
      <SiteFooter />
    </>
  );
}
