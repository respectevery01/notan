import Link from "next/link";
import { Link2, Mail, Rss, type LucideIcon } from "lucide-react";
import { getSiteConfig } from "@/lib/siteConfig";
import { getBeian } from "@/lib/beian";
import BeianInfo from "./BeianInfo";

const FT_ICONS: Record<string, LucideIcon> = {
  rss: Rss,
  mail: Mail,
  link: Link2,
};

export default function SiteFooter() {
  const cfg = getSiteConfig();
  const { copyright, links, meta } = cfg.footer;
  const beian = getBeian();
  return (
    <footer className="site-ft">
      <div className="site-ft-in">
        <div className="site-ft-row">
          <span className="site-ft-copy">{copyright}</span>
          {links.length > 0 && (
            <nav className="site-ft-links" aria-label="页脚">
              {links.map((l) => {
                const Icon = l.icon ? FT_ICONS[l.icon] : undefined;
                return (
                  <Link key={l.href + l.text} href={l.href}>
                    {Icon && <Icon size={14} strokeWidth={1.6} aria-hidden="true" />}
                    {l.text}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>
        <div className="site-ft-meta">
          <BeianInfo initial={beian} />
          {meta.map((l) => (
            <Link key={l.href + l.text} href={l.href}>
              {l.text}
              {/^https?:/.test(l.href) && <span aria-hidden="true"> ↗</span>}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
