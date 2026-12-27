"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RotateCcw, Ruler } from "lucide-react";

/* ------------------------------------------------------------------ *
 * Typography dock — ported from cuvii.dev's typography-dock chunk
 * (clean-room reimplementation of observed behaviour / measurements).
 * ------------------------------------------------------------------ */

type Pane = "presets" | "font" | "params" | "wrap";
type WrapMode = "wrap" | "pretty" | "balance";

type Values = {
  font: string;
  measure: number;
  size: number;
  leading: number;
  tracking: number;
  paraGap: number;
  weight: number;
  wrap: WrapMode;
};

type Preset = {
  id: string;
  label: string;
  font: string;
  measure: number;
  size: number;
  leading: number;
  tracking: number;
  paraGap: number;
  weight: number;
};

const KEY_ORDER: (keyof Values)[] = ["font", "measure", "size", "leading", "tracking", "paraGap", "weight", "wrap"];

const PRESETS: Preset[] = [
  { id: "default", label: "默认", font: "sans", measure: 640, size: 16, leading: 1.75, tracking: 0, paraGap: 16, weight: 400 },
  { id: "linear", label: "Linear", font: "sans", measure: 640, size: 15, leading: 1.6, tracking: -0.011, paraGap: 12, weight: 450 },
  { id: "apple", label: "Apple Newsroom", font: "sans", measure: 640, size: 17, leading: 1.65, tracking: 0, paraGap: 18, weight: 400 },
  { id: "initium", label: "端传媒", font: "genryu", measure: 640, size: 17, leading: 1.85, tracking: 0.02, paraGap: 22, weight: 400 },
  { id: "mintlify", label: "Mintlify", font: "sans", measure: 640, size: 15, leading: 1.75, tracking: 0, paraGap: 16, weight: 400 },
  { id: "tonsky", label: "tonsky.me", font: "sans", measure: 600, size: 18, leading: 1.6, tracking: 0, paraGap: 18, weight: 400 },
];

const SANS_STACK =
  '"Inter Variable", "Inter", system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';

const FONTS: Record<string, { label: string; family: string; scale: number; weight: number; tracking: number }> = {
  sans: { label: "系统黑体", family: SANS_STACK, scale: 1, weight: 400, tracking: 0 },
  wenkai: { label: "霞鹜文楷", family: '"LXGW WenKai GB", "LXGW WenKai", "Kaiti SC", "STKaiti", serif', scale: 1, weight: 400, tracking: 0 },
  genryu: { label: "源流明体", family: '"GenRyuMin2", "Songti SC", "Noto Serif SC", "Source Han Serif SC", serif', scale: 1, weight: 400, tracking: 0 },
  fangsong: { label: "朱雀仿宋", family: '"Zhuque Fangsong", "FangSong", "STFangsong", serif', scale: 1, weight: 400, tracking: 0 },
};
const FONT_ORDER = ["sans", "wenkai", "genryu", "fangsong"];

const WRAPS: { id: WrapMode; label: string; sub: string }[] = [
  { id: "wrap", label: "默认", sub: "逐行填满" },
  { id: "pretty", label: "行尾优化", sub: "减少末行孤字" },
  { id: "balance", label: "各行均衡", sub: "尽量等长" },
];

type SliderDef = {
  key: keyof Values;
  group: "layout" | "type";
  min: number;
  max: number;
  step: number;
  suffix: string;
  label: string;
  formatValue: (v: number) => string;
  formatAria: (v: number) => string;
};

const SLIDERS: SliderDef[] = [
  { key: "measure", group: "layout", min: 360, max: 640, step: 10, suffix: "px", label: "行宽", formatValue: (v) => String(Math.round(v)), formatAria: (v) => `${Math.round(v)}px` },
  { key: "leading", group: "layout", min: 1.35, max: 2.15, step: 0.05, suffix: "", label: "行高", formatValue: (v) => v.toFixed(2), formatAria: (v) => v.toFixed(2) },
  { key: "paraGap", group: "layout", min: 6, max: 32, step: 2, suffix: "px", label: "段距", formatValue: (v) => String(Math.round(v)), formatAria: (v) => `${Math.round(v)}px` },
  { key: "size", group: "type", min: 14, max: 20, step: 0.5, suffix: "px", label: "字号", formatValue: (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1)), formatAria: (v) => `${Number.isInteger(v) ? String(v) : v.toFixed(1)}px` },
  { key: "weight", group: "type", min: 350, max: 600, step: 25, suffix: "", label: "字重", formatValue: (v) => String(Math.round(v)), formatAria: (v) => String(Math.round(v)) },
  {
    key: "tracking", group: "type", min: -0.02, max: 0.06, step: 0.005, suffix: "em", label: "字距",
    formatValue: (v) => { const t = Math.round(v * 1000) / 1000; return Math.abs(t) < 5e-4 ? "0" : `${t > 0 ? "+" : ""}${t}`; },
    formatAria: (v) => { const t = Math.round(v * 1000) / 1000; return Math.abs(t) < 5e-4 ? "0em" : `${t > 0 ? "+" : ""}${t}em`; },
  },
];

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

const hasFinePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ------------------------------ Slider ------------------------------ */

function Slider({
  def,
  value,
  dirty,
  onChange,
  onDragChange,
}: {
  def: SliderDef;
  value: number;
  dirty: boolean;
  onChange: (v: number) => void;
  onDragChange: (dragging: boolean) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(false);
  const [dragging, setDragging] = useState(false);
  const state = useRef({ dragging: false, hover: false, focus: false, drag: null as null | { id: number; startX: number; startY: number; originX: number; width: number }, moved: false });
  const progress = clamp((value - def.min) / (def.max - def.min), 0, 1);
  const pRef = useRef(progress);

  const computeHandleOpacity = useCallback(() => {
    const el = rootRef.current, lab = labelRef.current, val = valueRef.current;
    if (!el || !lab || !val) return 0;
    const p = pRef.current;
    const w = Math.max(el.offsetWidth, 1);
    const labelEnd = (lab.offsetLeft + lab.offsetWidth + 12) / w;
    const valueStart = (val.offsetLeft - 12) / w;
    const fade = 10 / w;
    const a = clamp((p - labelEnd) / fade, 0, 1);
    const b = clamp((valueStart - p) / fade, 0, 1);
    return Math.min(a, b);
  }, []);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    pRef.current = progress;
    el.style.setProperty("--p", progress.toFixed(5));
    el.style.setProperty("--handle-op", computeHandleOpacity().toFixed(3));
    el.dataset.atMin = String(progress <= 0.002);
    el.dataset.atMax = String(progress >= 0.999);
  }, [progress, computeHandleOpacity, value]);

  useEffect(() => {
    const onResize = () => {
      const el = rootRef.current;
      if (el) el.style.setProperty("--handle-op", computeHandleOpacity().toFixed(3));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [computeHandleOpacity]);

  const snap = (v: number) => {
    const c = clamp(v, def.min, def.max);
    if (c === def.min || c === def.max) return c;
    return clamp(Number((def.min + Math.round((c - def.min) / def.step) * def.step).toFixed(12)), def.min, def.max);
  };

  const updateFromPointer = (clientX: number) => {
    const d = state.current.drag;
    const el = rootRef.current;
    if (!d || !el) return;
    const t = (clientX - d.originX) / d.width;
    el.style.setProperty("--p", clamp(t, 0, 1).toFixed(5));
    const next = snap(def.min + clamp(t, 0, 1) * (def.max - def.min));
    if (next !== value) onChange(next);
  };

  const beginDrag = (e: React.PointerEvent) => {
    const el = rootRef.current;
    if (!el) return;
    try { el.setPointerCapture(e.pointerId); } catch {}
    state.current.dragging = true;
    state.current.moved = true;
    setDragging(true);
    onDragChange(true);
    el.dataset.active = "true";
    el.dataset.dragging = "true";
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const el = rootRef.current;
    if (!el || state.current.drag || !e.isPrimary || e.button !== 0) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return;
    e.preventDefault();
    const rel = e.clientX - (rect.left + pRef.current * rect.width);
    const onHandle = Math.abs(rel) <= 6;
    state.current.drag = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: onHandle ? rect.left + rel : rect.left,
      width: rect.width,
    };
    state.current.moved = false;
    if (e.pointerType !== "touch") {
      beginDrag(e);
      if (!onHandle) updateFromPointer(e.clientX);
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = state.current.drag;
    if (!d || d.id !== e.pointerId) return;
    if (!state.current.dragging) {
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (Math.hypot(dx, dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) { state.current.drag = null; return; }
      beginDrag(e);
    }
    updateFromPointer(e.clientX);
  };

  const endDrag = (e: React.PointerEvent) => {
    const d = state.current.drag;
    if (!d || d.id !== e.pointerId) return;
    if (!state.current.dragging && e.type === "pointerup") updateFromPointer(e.clientX);
    state.current.drag = null;
    if (state.current.dragging) {
      state.current.dragging = false;
      setDragging(false);
      onDragChange(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    let delta = 0;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") delta = def.step;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") delta = -def.step;
    else if (e.key === "Home") delta = def.min - value;
    else if (e.key === "End") delta = def.max - value;
    else return;
    e.preventDefault();
    onChange(snap(value + delta));
  };

  const isActive = active || dragging;

  return (
    <div
      ref={rootRef}
      className="td-slider"
      role="slider"
      tabIndex={0}
      aria-label={def.label}
      aria-valuemin={def.min}
      aria-valuemax={def.max}
      aria-valuenow={value}
      aria-valuetext={def.formatAria(value)}
      data-active={isActive ? "true" : "false"}
      data-dragging={dragging ? "true" : "false"}
      data-dirty={dirty ? "true" : "false"}
      data-at-min={progress <= 0.002 ? "true" : "false"}
      data-at-max={progress >= 0.999 ? "true" : "false"}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onPointerEnter={() => { state.current.hover = true; setActive(true); }}
      onPointerLeave={() => { state.current.hover = false; if (!state.current.focus) setActive(false); }}
      onFocus={() => { state.current.focus = true; setActive(true); }}
      onBlur={() => { state.current.focus = false; if (!state.current.hover) setActive(false); }}
      onKeyDown={onKeyDown}
    >
      <div className="td-slider-bg" aria-hidden="true"><div className="td-slider-fill" /></div>
      <span ref={labelRef} className="td-slider-label">{def.label}</span>
      <span ref={valueRef} className="td-slider-val">
        <span>{def.formatValue(value)}</span>
        {def.suffix ? <span className="td-slider-suf">{def.suffix}</span> : null}
      </span>
      <div className="td-slider-handle" aria-hidden="true" />
    </div>
  );
}

/* ------------------------------ Guides ------------------------------ */

type Guide = {
  kind: "text" | "heading" | "gap" | "heading-gap";
  top: number;
  left: number;
  width: number;
  height: number;
  lineHeight: number;
  label: string;
};

function computeGuides(article: HTMLElement): Guide[] {
  const n = article.getBoundingClientRect();
  const out: Guide[] = [];
  let prev: { tag: string; bottom: number } | null = null;
  const kids = Array.from(article.children).filter((el) => {
    const tag = el.tagName;
    return tag === "P" || tag === "H2";
  });
  for (const el of kids) {
    const r = el.getBoundingClientRect();
    const top = r.top - n.top;
    const cs = getComputedStyle(el);
    const lh = parseFloat(cs.lineHeight);
    const gap = prev ? top - prev.bottom : 0;
    if (prev && gap > 0 && (prev.tag === "H2" || (prev.tag === "P" && el.tagName === "P"))) {
      const g = Math.round(gap);
      const isHeading = prev.tag === "H2";
      out.push({
        kind: isHeading ? "heading-gap" : "gap",
        top: prev.bottom,
        left: r.left - n.left,
        width: r.width,
        height: gap,
        lineHeight: 0,
        label: isHeading ? `${g}px` : `段距 ${g}px`,
      });
    }
    if (el.tagName === "P") {
      out.push({ kind: "text", top, left: r.left - n.left, width: r.width, height: r.height, lineHeight: lh, label: "" });
    } else {
      out.push({
        kind: "heading",
        top,
        left: r.left - n.left,
        width: r.width,
        height: r.height,
        lineHeight: lh,
        label: `H2 · ${parseFloat(cs.fontSize)}/${lh} · ${cs.fontWeight}`,
      });
    }
    prev = { tag: el.tagName, bottom: top + r.height };
  }
  return out;
}

/* --------------------------- Main component --------------------------- */

export default function TypographyDock() {
  const [article, setArticle] = useState<HTMLElement | null>(null);
  const [base, setBase] = useState<Values>({
    font: "sans", measure: 640, size: 16, leading: 1.75, tracking: 0, paraGap: 16, weight: 400, wrap: "wrap",
  });
  const baseRef = useRef(base);
  const [overrides, setOverrides] = useState<Partial<Values>>({});
  const [presetId, setPresetId] = useState<string>("default");
  const [pane, setPane] = useState<Pane | null>(null);
  const [pinned, setPinned] = useState(false);
  const [hoverGuide, setHoverGuide] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [guides, setGuides] = useState<Guide[]>([]);
  const [dockLeft, setDockLeft] = useState<number | null>(null);
  const [metrics, setMetrics] = useState<{ pillX: number; pillW: number; heights: Record<string, number>; popX: Record<string, number> }>({
    pillX: 0, pillW: 0, heights: {}, popX: {},
  });

  const rootRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const paneRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const closeTimer = useRef<number | null>(null);

  const values: Values = useMemo(() => ({ ...base, ...overrides }), [base, overrides]);

  const applied = useMemo(() => {
    return KEY_ORDER.filter((k) => {
      const o = overrides[k];
      if (o !== undefined && o !== base[k]) return true;
      return k === "size" && overrides.font !== undefined && overrides.font !== base.font;
    });
  }, [overrides, base]);

  const isDirty = pinned || applied.length > 0;
  const guidesVisible = pinned || hoverGuide;

  /* ---- locate the article element ---- */
  useEffect(() => {
    const el = document.querySelector("article.prose") as HTMLElement | null;
    if (!el) return;
    setArticle(el);
    el.style.position = "relative";
  }, []);

  /* ---- measure base values from the article's computed style ---- */
  const measureBase = useCallback(() => {
    const el = article;
    if (!el) return;
    const ps = el.querySelectorAll(":scope > p");
    const first = ps[0] as HTMLElement | undefined;
    const second = ps[1] as HTMLElement | undefined;
    if (!first) return;
    const cs = getComputedStyle(first);
    const size = parseFloat(cs.fontSize);
    const leading = parseFloat(cs.lineHeight) / size;
    const tracking = (parseFloat(cs.letterSpacing) || 0) / size;
    const weight = parseFloat(cs.fontWeight);
    const paraGap = second ? parseFloat(getComputedStyle(second).marginTop) : 16;
    const tws = (cs as CSSStyleDeclaration & { textWrapStyle?: string }).textWrapStyle;
    const wrap: WrapMode = tws === "pretty" || tws === "balance" ? tws : "wrap";
    const measured: Values = {
      font: "sans",
      measure: 640,
      size: Math.round(size * 10) / 10,
      leading: Math.round(leading * 100) / 100,
      tracking: Math.round(tracking * 1000) / 1000,
      paraGap: Math.round(paraGap),
      weight,
      wrap,
    };
    baseRef.current = measured;
    setBase(measured);
  }, [article]);

  useLayoutEffect(() => {
    if (!article) return;
    measureBase();
    const onResize = () => measureBase();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [article, measureBase]);

  /* ---- apply values to the article ---- */
  useEffect(() => {
    if (!article) return;
    const f = FONTS[values.font] ?? FONTS.sans;
    article.removeAttribute("data-typo-dock");
    (["--typo-font", "--typo-measure", "--typo-size", "--typo-lh", "--typo-track", "--typo-para-gap", "--typo-weight", "--typo-wrap"] as const).forEach((v) =>
      article.style.removeProperty(v)
    );
    if (applied.length > 0) {
      const vars: Record<string, string> = {
        "--typo-measure": `${Math.round(values.measure)}px`,
        "--typo-font": f.family,
        "--typo-size": `${Math.round(values.size * f.scale * 10) / 10}px`,
        "--typo-weight": values.weight.toFixed(0),
        "--typo-lh": String(values.leading),
        "--typo-track": `${values.tracking}em`,
        "--typo-para-gap": `${Math.round(values.paraGap)}px`,
        "--typo-wrap": values.wrap,
      };
      applied.forEach((k) => {
        const map: Record<string, string> = {
          font: "--typo-font", measure: "--typo-measure", size: "--typo-size", leading: "--typo-lh",
          tracking: "--typo-track", paraGap: "--typo-para-gap", weight: "--typo-weight", wrap: "--typo-wrap",
        };
        article.style.setProperty(map[k], vars[map[k]]);
      });
      article.setAttribute("data-typo-dock", applied.join(" "));
    }
    article.dataset.typoDragging = dragging ? "true" : "false";
  }, [article, values, applied, dragging]);

  useEffect(() => () => {
    if (!article) return;
    article.removeAttribute("data-typo-dock");
    (["--typo-font", "--typo-measure", "--typo-size", "--typo-lh", "--typo-track", "--typo-para-gap", "--typo-weight", "--typo-wrap"] as const).forEach((v) =>
      article.style.removeProperty(v)
    );
  }, [article]);

  /* ---- guides ---- */
  useEffect(() => {
    if (!article || !guidesVisible) return;
    const update = () => setGuides(computeGuides(article));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(article);
    article.querySelectorAll(":scope > p, :scope > h2").forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, [article, guidesVisible, values, applied]);

  /* ---- dock horizontal anchor (center on article column) ---- */
  useEffect(() => {
    if (!article) return;
    const update = () => {
      const r = article.getBoundingClientRect();
      setDockLeft(r.left + r.width / 2);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(article);
    window.addEventListener("resize", update);
    return () => { ro.disconnect(); window.removeEventListener("resize", update); };
  }, [article]);

  /* ---- dock / popover metrics ---- */
  const measureMetrics = useCallback(() => {
    const dock = rootRef.current;
    if (!dock) return;
    const heights: Record<string, number> = {};
    for (const p of ["presets", "font", "params", "wrap"] as Pane[]) {
      const el = paneRefs.current[p];
      if (el) heights[p] = Math.ceil(el.offsetHeight);
    }
    const btn = pane ? btnRefs.current[pane] : null;
    const pill = btn ? { x: btn.offsetLeft, w: btn.offsetWidth } : { x: 0, w: 0 };
    const popX: Record<string, number> = {};
    for (const p of ["presets", "font", "params", "wrap"] as Pane[]) {
      const b = btnRefs.current[p];
      if (!b) continue;
      const rect = b.getBoundingClientRect();
      const parent = dock.getBoundingClientRect();
      const centerInDock = rect.left - parent.left + rect.width / 2;
      const clampMin = 10 - parent.left;
      const clampMax = window.innerWidth - 10 - 252 - parent.left;
      popX[p] = Math.round(Math.max(clampMin, Math.min(clampMax, centerInDock - 126)));
    }
    const dockRect = dock.getBoundingClientRect();
    const popLeft = dockRect.left + (pane ? popX[pane] : 0);
    // make sure the popover stays within the viewport
    for (const p of Object.keys(popX)) {
      popX[p] = Math.round(Math.max(8 - dockRect.left, Math.min(window.innerWidth - 8 - 252 - dockRect.left, popX[p] + (dockRect.left + popX[p] < 8 ? 8 - (dockRect.left + popX[p]) : 0))));
    }
    setMetrics({ pillX: pill.x, pillW: pill.w, heights, popX });
  }, [pane]);

  useEffect(() => {
    measureMetrics();
    const onResize = () => measureMetrics();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [measureMetrics, values, applied.length, article]);

  useEffect(() => {
    if (!pane) return;
    measureMetrics();
    const btn = btnRefs.current[pane];
    if (btn) {
      // scroll the pane to top each time it opens
      const el = paneRefs.current[pane];
      if (el) el.scrollTop = 0;
    }
  }, [pane, measureMetrics, values]);

  /* ---- pane switch slide (cuvii: 200ms in / 140ms out, cubic-bezier(.2,0,0,1)) ---- */
  const prevPaneRef = useRef<Pane | null>(null);
  useEffect(() => {
    const prev = prevPaneRef.current;
    prevPaneRef.current = pane;
    if (!pane || !prev || prev === pane) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const order: Pane[] = ["presets", "font", "params", "wrap"];
    const dir = order.indexOf(pane) >= order.indexOf(prev) ? 1 : -1;
    const easing = "cubic-bezier(0.2, 0, 0, 1)";
    paneRefs.current[pane]?.animate(
      [{ transform: `translate3d(${dir * 10}px, 0, 0)` }, { transform: "translate3d(0, 0, 0)" }],
      { duration: 200, easing }
    );
    paneRefs.current[prev]?.animate(
      [{ transform: "translate3d(0, 0, 0)" }, { transform: `translate3d(${-dir * 10}px, 0, 0)` }],
      { duration: 140, easing }
    );
  }, [pane]);

  /* ---- open/close ---- */
  const cancelClose = () => {
    if (closeTimer.current !== null) { window.clearTimeout(closeTimer.current); closeTimer.current = null; }
  };
  const scheduleClose = () => {
    if (dragging) return;
    cancelClose();
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null;
      if (!stateDragRef.current) setPane(null);
    }, 160);
  };
  const stateDragRef = useRef(false);
  stateDragRef.current = dragging;

  useEffect(() => {
    if (!pane) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPane(null);
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (rootRef.current && !rootRef.current.contains(t)) setPane(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [pane]);

  /* ---- actions ---- */
  const applyPreset = (p: Preset) => {
    setPresetId(p.id);
    if (p.id === "default") {
      setOverrides((o) => (o.wrap ? { wrap: o.wrap } : {}));
    } else {
      setOverrides((o) => ({
        ...o,
        font: p.font, measure: p.measure, size: p.size, leading: p.leading,
        tracking: p.tracking, paraGap: p.paraGap, weight: p.weight,
      }));
    }
  };
  const applyFont = (id: string) => {
    const f = FONTS[id];
    if (!f) return;
    setPresetId("custom");
    setOverrides((o) => ({ ...o, font: id, weight: f.weight, tracking: f.tracking }));
  };
  const updateSlider = (key: keyof Values, v: number) => {
    setPresetId("custom");
    setOverrides((o) => ({ ...o, [key]: v }));
  };
  const applyWrap = (w: WrapMode) => setOverrides((o) => ({ ...o, wrap: w }));
  const reset = () => {
    setPresetId("default");
    setOverrides({});
    setPinned(false);
    setHoverGuide(false);
  };

  const activePreset = PRESETS.some((p) => p.id === presetId) ? presetId : null;
  const charsPerLine = useMemo(() => {
    const w = values.measure;
    const per = w === 0 ? 1 : values.size * (1 + Math.max(0, values.tracking));
    return Math.max(10, Math.round(w / Math.max(per, 4)));
  }, [values.measure, values.size, values.tracking]);

  const panes: Pane[] = ["presets", "font", "params", "wrap"];
  const paneIndex = pane ? panes.indexOf(pane) : -1;

  return (
    <>
      {article ? createPortal(
        <div className="td-guides" data-visible={guidesVisible ? "true" : "false"} aria-hidden="true">
          {guides.some((g) => g.kind === "text") ? (() => {
            const t = guides.find((g) => g.kind === "text")!;
            return (
              <div className="td-rails" style={{ left: t.left, width: t.width }}>
                <div className="td-caliper" />
              </div>
            );
          })() : null}
          {guides.map((g, i) => (
            <div
              key={i}
              className="td-guide"
              data-typo-guide={g.kind}
              style={{
                top: g.top, left: g.left, width: g.width, height: g.height,
                ...(g.kind === "text" ? ({ "--guide-line": `${g.lineHeight}px` } as React.CSSProperties) : {}),
              } as React.CSSProperties}
            >
              {g.label}
            </div>
          ))}
        </div>,
        article
      ) : null}

      <div
        className="td-dock"
        ref={rootRef}
        style={dockLeft !== null ? { left: `${dockLeft}px` } : undefined}
        onPointerEnter={() => cancelClose()}
        onPointerLeave={() => { if (hasFinePointer()) { setHoverGuide(false); scheduleClose(); } }}
      >
        <div className="td-toolbar" role="toolbar" aria-label="排版控制栏">
          <div
            className="td-pill"
            ref={pillRef}
            data-visible={pane ? "true" : "false"}
            aria-hidden="true"
            style={{ transform: `translate3d(${metrics.pillX}px, 0, 0)`, width: metrics.pillW }}
          />
          {(["presets", "font", "params", "wrap"] as Pane[]).map((p) => (
            <button
              key={p}
              type="button"
              ref={(el) => { btnRefs.current[p] = el; }}
              className="td-btn"
              data-open={pane === p ? "true" : "false"}
              aria-expanded={pane === p}
              aria-haspopup="listbox"
              onPointerEnter={() => { if (hasFinePointer()) setPane(p); }}
              onKeyDown={(e) => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); setPane(p); } }}
              onClick={(e) => {
                e.stopPropagation();
                if (hasFinePointer()) { setPane(p); return; }
                setPane((cur) => (cur === p ? null : p));
              }}
            >
              {{ presets: "预设", font: "字体", params: "参数", wrap: "断行" }[p]}
            </button>
          ))}
          <span className="td-rule" aria-hidden="true" />
          <button
            type="button"
            className="td-btn td-guides-btn"
            aria-pressed={pinned ? "true" : "false"}
            title="预览版心、行高与段距辅助线"
            aria-label="辅助线"
            onPointerEnter={() => { if (hasFinePointer()) { setHoverGuide(true); setPane(null); } }}
            onPointerLeave={() => { if (hasFinePointer()) setHoverGuide(false); }}
            onClick={() => setPinned((v) => !v)}
          >
            <Ruler size={13.5} strokeWidth={1.6} aria-hidden="true" />
            <span className="td-guides-label">辅助线</span>
          </button>
        </div>

        <button
          type="button"
          className="td-reset"
          data-visible={isDirty ? "true" : "false"}
          tabIndex={isDirty ? 0 : -1}
          aria-label="重置排版"
          title="重置排版"
          onPointerEnter={() => { if (hasFinePointer()) scheduleClose(); }}
          onClick={reset}
        >
          <RotateCcw size={13} strokeWidth={1.6} aria-hidden="true" />
        </button>

        <div
          className="td-pop"
          ref={popRef}
          data-open={pane ? "true" : "false"}
          data-morph="true"
          style={(() => {
            const cur = pane;
            const btn = cur ? btnRefs.current[cur] : null;
            const px = cur ? metrics.popX[cur] ?? 0 : 0;
            return {
              height: cur ? `${metrics.heights[cur] ?? 140}px` : undefined,
              ["--pop-x"]: `${px}px`,
              ["--pop-ox"]: btn ? `${btn.offsetLeft + btn.offsetWidth / 2 - px}px` : "50%",
            } as React.CSSProperties;
          })()}
        >
          <div className="td-pop-view">
            {/* presets */}
            <div ref={(el) => { paneRefs.current.presets = el; }} className="td-pane" data-active={pane === "presets" ? "true" : "false"}>
              <div className="td-list-pad">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    role="option"
                    aria-selected={activePreset === p.id}
                    className="td-opt"
                    onClick={() => applyPreset(p)}
                  >
                    <span className="td-opt-name">{p.label}</span>
                    <span className="td-opt-val">{p.id === "default" ? `${base.size} / ${base.leading.toFixed(2)}` : `${p.size} / ${p.leading.toFixed(2)}`}</span>
                  </button>
                ))}
              </div>
            </div>
            {/* font */}
            <div ref={(el) => { paneRefs.current.font = el; }} className="td-pane" data-active={pane === "font" ? "true" : "false"}>
              <div className="td-list-pad">
                {FONT_ORDER.map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="option"
                    aria-selected={values.font === id}
                    className="td-opt"
                    onClick={() => applyFont(id)}
                    style={id !== "sans" ? { fontFamily: FONTS[id].family } : undefined}
                  >
                    <span className="td-opt-name">{FONTS[id].label}</span>
                  </button>
                ))}
              </div>
            </div>
            {/* params */}
            <div ref={(el) => { paneRefs.current.params = el; }} className="td-pane" data-active={pane === "params" ? "true" : "false"}>
              <div className="td-params">
                <div className="td-group">
                  <div className="td-group-head">
                    <span>版面</span>
                    <span className="td-cpl">约 {charsPerLine} 字/行</span>
                  </div>
                  {SLIDERS.filter((s) => s.group === "layout").map((s) => (
                    <Slider key={s.key} def={s} value={values[s.key] as number}
                      dirty={overrides[s.key] !== undefined && overrides[s.key] !== base[s.key]}
                      onChange={(v) => updateSlider(s.key, v)}
                      onDragChange={(d) => { setDragging(d); if (d) cancelClose(); }} />
                  ))}
                </div>
                <div className="td-group">
                  <div className="td-group-head"><span>文字</span></div>
                  {SLIDERS.filter((s) => s.group === "type").map((s) => (
                    <Slider key={s.key} def={s} value={values[s.key] as number}
                      dirty={overrides[s.key] !== undefined && overrides[s.key] !== base[s.key]}
                      onChange={(v) => updateSlider(s.key, v)}
                      onDragChange={(d) => { setDragging(d); if (d) cancelClose(); }} />
                  ))}
                </div>
              </div>
            </div>
            {/* wrap */}
            <div ref={(el) => { paneRefs.current.wrap = el; }} className="td-pane" data-active={pane === "wrap" ? "true" : "false"}>
              <div className="td-list-pad">
                {WRAPS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    role="option"
                    aria-selected={values.wrap === w.id}
                    className="td-opt td-opt-wrap"
                    onClick={() => applyWrap(w.id)}
                  >
                    <span className="td-opt-stack">
                      <span className="td-opt-name">{w.label}</span>
                      <span className="td-opt-sub">{w.sub}</span>
                    </span>
                    <span className="td-opt-val">{w.id}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
