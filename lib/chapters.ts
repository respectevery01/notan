export type Chapter = { slug: string; label: string; color: string; };
export const CHAPTERS: Chapter[] = [
  { slug: "", label: "Hello", color: "oklch(0.692162 0.136523 70.1126)" },
  { slug: "tokens", label: "Token", color: "oklch(0.603636 0.133712 254.188)" },
  { slug: "color", label: "色彩", color: "oklch(0.628702 0.105826 56.4622)" },
  { slug: "typography", label: "字体排版", color: "oklch(0.59337 0.080822 266.472)" },
  { slug: "icons", label: "图标", color: "oklch(0.612327 0.128811 295.752)" },
  { slug: "layout", label: "布局", color: "oklch(0.683151 0.125565 84.6468)" },
  { slug: "components", label: "组件", color: "oklch(0.675948 0.13537 39.6471)" },
  { slug: "information-architecture", label: "信息架构", color: "oklch(0.607812 0.070406 204.134)" },
  { slug: "wording", label: "Wording", color: "oklch(0.617163 0.082162 68.4408)" },
  { slug: "feedback", label: "反馈", color: "oklch(0.633271 0.144351 0.292589)" },
  { slug: "motion", label: "动效", color: "oklch(0.615 0.125 142)" },
  { slug: "agent-ergonomics", label: "与 AI 协作", color: "oklch(0.629932 0.101107 215.971)" },
  { slug: "craft-checklist", label: "精修清单", color: "oklch(0.62107 0.086302 57.3844)" },
  { slug: "resources", label: "资源", color: "oklch(0.577977 0.068636 241.611)" },
];
export const chapterBySlug = (slug: string) => CHAPTERS.find((c) => c.slug === slug);
