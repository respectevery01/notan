import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";

export type NavItem = { text: string; href: string };
export type FooterLink = { text: string; href: string; icon?: string };
export type FriendLink = { name: string; url: string; desc?: string; avatar?: string };
export type BeianItem = { text: string; href: string };
export type Beian = { icp?: BeianItem; mps?: BeianItem };
export type JourneyItem = { when: string; title: string; place: string };
export type ShelfGroup = { label: string; items: string[] };
export type Place = { city: string; lat: number; lng: number };
export type Analytics = { umami?: { src: string; websiteId: string }; ga4?: string; clarity?: string };
export type Book = {
  title: string;
  author: string;
  status: "reading" | "read" | "want";
  note?: string;
  link?: string;
  cover?: string;
  year?: number;
  favorite?: boolean;
};

export type SiteConfig = {
  theme: { name: string; description: string };
  site: { title: string; description: string; since: number; author: string; langSwitch: boolean };
  nav: NavItem[];
  footer: { copyright: string; links: FooterLink[]; meta: FooterLink[]; beian: Beian };
  toc: { gap: number; edge: number };
  feedback: { blockDislike: boolean };
  bits: { years: number };
  home: {
    title: string;
    now: string;
    bio: string[];
    journey: JourneyItem[];
    about: string[];
    shelf: ShelfGroup[];
    links: FooterLink[];
    place?: Place;
  };
  friends: FriendLink[];
  analytics: Analytics;
  books: Book[];
};

const DEFAULTS: SiteConfig = {
  theme: { name: "Notan", description: "以排版为先的笔记与博客主题" },
  site: { title: "Notan", description: "", since: 2026, author: "Jask", langSwitch: false },
  nav: [
    { text: "笔记", href: "/notes/" },
    { text: "博客", href: "/blog/" },
  ],
  footer: { copyright: "© Notan since 2026", links: [], meta: [], beian: {} },
  toc: { gap: 26, edge: 70 },
  feedback: { blockDislike: true },
  bits: { years: 2 },
  home: {
    title: "设计笔记",
    now: "",
    bio: ["把界面拆开，讲清楚每个决定。", "从 Token 到动效，逐步搭建自己的设计系统。", "不断学习，无限进步。"],
    journey: [
      { when: "2024 — 现在", title: "独立开发者", place: "设计系统 · 内容站" },
    ],
    about: ["这是一份持续更新的设计笔记：每章讲一个主题，尽量用可交互的例子把细节说清楚。"],
    shelf: [],
    links: [],
  },
  friends: [],
  analytics: {},
  books: [],
};

let cached: SiteConfig | null = null;

const str = (v: unknown, fallback: string) => (typeof v === "string" && v.trim() ? v : fallback);
const num = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);

const parseList = <T extends { text: string; href: string; icon?: string }>(v: unknown, fallback: T[]): T[] => {
  if (!Array.isArray(v)) return fallback;
  const out = v
    .filter((x): x is { text?: unknown; href?: unknown; icon?: unknown } => !!x && typeof x === "object")
    .map((x) => {
      const item: { text: string; href: string; icon?: string } = { text: String(x.text ?? "").trim(), href: String(x.href ?? "").trim() };
      if (typeof x.icon === "string" && x.icon.trim()) item.icon = x.icon.trim();
      return item;
    })
    .filter((x) => x.text && x.href);
  return out as T[];
};

const strList = (v: unknown, fallback: string[]): string[] => {
  if (!Array.isArray(v)) return fallback;
  const out = v.map((x) => String(x ?? "").trim()).filter(Boolean);
  return out.length ? out : fallback;
};

const parseJourney = (v: unknown, fallback: JourneyItem[]): JourneyItem[] => {
  if (!Array.isArray(v)) return fallback;
  const out = v
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
    .map((x) => ({
      when: String(x.when ?? "").trim(),
      title: String(x.title ?? "").trim(),
      place: String(x.place ?? "").trim(),
    }))
    .filter((j) => j.title);
  return out.length ? out : fallback;
};

const parseShelf = (v: unknown): ShelfGroup[] => {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
    .map((x) => ({
      label: String(x.label ?? "").trim(),
      items: Array.isArray(x.items) ? x.items.map((i) => String(i ?? "").trim()).filter(Boolean) : [],
    }))
    .filter((g) => g.label && g.items.length);
};

const parseBooks = (v: unknown): Book[] => {
  if (!Array.isArray(v)) return [];
  const ok = new Set(["reading", "read", "want"]);
  return v
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
    .map((x) => {
      const st = String(x.status ?? "reading");
      return {
        title: String(x.title ?? "").trim(),
        author: String(x.author ?? "").trim(),
        status: (ok.has(st) ? st : "reading") as Book["status"],
        note: typeof x.note === "string" && x.note.trim() ? x.note.trim() : undefined,
        link: typeof x.link === "string" && x.link.trim() ? x.link.trim() : undefined,
        cover: typeof x.cover === "string" && x.cover.trim() ? x.cover.trim() : undefined,
        year: typeof x.year === "number" ? x.year : undefined,
        favorite: x.favorite === true ? true : undefined,
      };
    })
    .filter((b) => b.title);
};

const parseFriends = (v: unknown): FriendLink[] => {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
    .map((x) => ({
      name: String(x.name ?? "").trim(),
      url: String(x.url ?? "").trim(),
      desc: typeof x.desc === "string" && x.desc.trim() ? x.desc.trim() : undefined,
      avatar: typeof x.avatar === "string" && x.avatar.trim() ? x.avatar.trim() : undefined,
    }))
    .filter((f) => f.name && f.url);
};

function parseBeian(v: unknown): Beian {
  if (!v || typeof v !== "object") return {};
  const o = v as { icp?: unknown; mps?: unknown };
  const item = (x: unknown, fallbackHref?: (digits: string) => string): BeianItem | undefined => {
    if (!x || typeof x !== "object") return undefined;
    const t = x as { text?: unknown; href?: unknown };
    const text = typeof t.text === "string" ? t.text.trim() : "";
    if (!text) return undefined;
    let href = typeof t.href === "string" ? t.href.trim() : "";
    if (!href && fallbackHref) {
      const digits = text.replace(/\D/g, "");
      if (digits) href = fallbackHref(digits);
    }
    return { text, href };
  };
  const out: Beian = {};
  const icp = item(o.icp, () => "https://beian.miit.gov.cn/");
  if (icp) out.icp = icp;
  const mps = item(o.mps, (digits) => `https://beian.gov.cn/portal/registerSystemInfo?recordcode=${digits}`);
  if (mps) out.mps = mps;
  return out;
}

/** Read site.config.yaml at build time. Falls back to defaults when missing/invalid. */
export function getSiteConfig(): SiteConfig {
  if (cached) return cached;
  const d = DEFAULTS;
  try {
    const raw = parse(fs.readFileSync(path.join(process.cwd(), "site.config.yaml"), "utf8")) ?? {};
    const o = raw as Record<string, any>;
    cached = {
      theme: {
        name: str(o.theme?.name, d.theme.name),
        description: str(o.theme?.description, d.theme.description),
      },
      site: {
        title: str(o.site?.title, d.site.title),
        description: str(o.site?.description, d.site.description),
        since: num(o.site?.since, d.site.since),
        author: str(o.site?.author, d.site.author),
        langSwitch: o.site?.langSwitch === true,
      },
      nav: parseList<NavItem>(o.nav, d.nav),
      footer: {
        copyright: str(o.footer?.copyright, d.footer.copyright),
        links: parseList<FooterLink>(o.footer?.links, d.footer.links),
        meta: parseList<FooterLink>(o.footer?.meta, d.footer.meta),
        beian: parseBeian(o.footer?.beian),
      },
      toc: {
        gap: num(o.toc?.gap, d.toc.gap),
        edge: num(o.toc?.edge, d.toc.edge),
      },
      feedback: {
        blockDislike: typeof o.feedback?.blockDislike === "boolean" ? o.feedback.blockDislike : d.feedback.blockDislike,
      },
      bits: {
        years: Math.max(1, Math.round(num(o.bits?.years, d.bits.years))),
      },
      home: {
        title: str(o.home?.title, d.home.title),
        now: str(o.home?.now, d.home.now),
        bio: strList(o.home?.bio, d.home.bio),
        journey: parseJourney(o.home?.journey, d.home.journey),
        about: strList(o.home?.about, d.home.about),
        shelf: parseShelf(o.home?.shelf),
        links: parseList<FooterLink>(o.home?.links, d.home.links),
        place: (() => {
          const pl = o.home?.place;
          if (!pl || typeof pl.city !== "string" || typeof pl.lat !== "number" || typeof pl.lng !== "number") return undefined;
          if (!Number.isFinite(pl.lat) || !Number.isFinite(pl.lng)) return undefined;
          return { city: pl.city.trim(), lat: pl.lat, lng: pl.lng };
        })(),
      },
      friends: parseFriends(o.friends),
      books: parseBooks(o.books),
      analytics: (() => {
        const a = o.analytics ?? {};
        const out: Analytics = {};
        if (a.umami && typeof a.umami.src === "string" && typeof a.umami.websiteId === "string" && a.umami.websiteId.trim()) {
          out.umami = { src: a.umami.src.trim(), websiteId: a.umami.websiteId.trim() };
        }
        if (typeof a.ga4 === "string" && a.ga4.trim()) out.ga4 = a.ga4.trim();
        if (typeof a.clarity === "string" && a.clarity.trim()) out.clarity = a.clarity.trim();
        return out;
      })(),
    };
  } catch {
    cached = d;
  }
  return cached;
}
