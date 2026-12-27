import { Link2, Mail, Rss } from "lucide-react";

/** Brand glyphs (lucide has no brand icons) — filled paths on a 24 grid. */
const BRAND: Record<string, string> = {
  github:
    "M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.6-1.3-1.6-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.7 2.7 1.2 3.4.9.1-.7.4-1.2.7-1.5-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.4 11.4 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5Z",
  x: "M18.9 2H22l-7.1 8.1L23 22h-6.5l-5.1-6.7L5.6 22H2.5l7.6-8.7L1 2h6.7l4.6 6.1L18.9 2Zm-1.1 18h1.7L6.4 3.8H4.6L17.8 20Z",
};

export default function SocialIcon({
  name,
  size = 14,
  className,
}: {
  name?: string;
  size?: number;
  className?: string;
}) {
  if (name && BRAND[name]) {
    return (
      <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d={BRAND[name]} />
      </svg>
    );
  }
  const L = name === "mail" ? Mail : name === "rss" ? Rss : name === "link" ? Link2 : null;
  if (!L) return null;
  return <L className={className} size={size} strokeWidth={1.7} aria-hidden="true" />;
}
