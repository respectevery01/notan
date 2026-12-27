"use client";

import { useEffect, useRef } from "react";
import { skyFor, type SkyCfg } from "@/lib/chapterSky";

type LabStop = [number, number, number];

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform vec3 uSky0, uSky1, uSky2, uSky3;
uniform float uSeed, uPrevSeed, uSeedMix, uAngle, uHorizonTilt, uSunX, uLift, uDark;
uniform float uSweep, uSweepDir;
uniform float uDissolve, uDissolveInset;
uniform vec3 uCanvasLab;
uniform vec2 uParallax;

float h12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec2 h22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}
float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  vec2 a = h22(i) * 2.0 - 1.0;
  vec2 b = h22(i + vec2(1.0, 0.0)) * 2.0 - 1.0;
  vec2 c = h22(i + vec2(0.0, 1.0)) * 2.0 - 1.0;
  vec2 d = h22(i + vec2(1.0, 1.0)) * 2.0 - 1.0;
  float v0 = dot(a, f);
  float v1 = dot(b, f - vec2(1.0, 0.0));
  float v2 = dot(c, f - vec2(0.0, 1.0));
  float v3 = dot(d, f - vec2(1.0, 1.0));
  return mix(mix(v0, v1, u.x), mix(v2, v3, u.x), u.y) * 0.5 + 0.5;
}
vec3 silkParts(float aspect, float seed) {
  vec2 p = vec2((vUv.x - 0.5) * aspect, vUv.y - 0.5) + uParallax * 0.085;
  float ca = cos(uAngle);
  float sa = sin(uAngle);
  vec2 q = mat2(ca, -sa, sa, ca) * p;
  vec2 seedOff = vec2(seed * 3.1, seed * 1.7);
  float w1 = gnoise(q * 0.72 + seedOff) * 2.0 - 1.0;
  float w2 = gnoise(q.yx * 0.64 - seedOff * 0.8 + vec2(4.2, 1.9)) * 2.0 - 1.0;
  vec2 w = q + vec2(w1 * 0.38, w2 * 0.34);
  float t1 = smoothstep(-0.95, 0.95, w.x * 0.82 + w.y * 0.52 + 0.15 * sin(w.y * 1.8 + w1));
  float t2 = smoothstep(0.12, 0.92, 0.5 + 0.5 * sin(w.x * 2.05 - w.y * 1.45 + w1 * 1.55));
  float crest = pow(smoothstep(0.38, 0.98, 0.5 + 0.5 * sin(w.x * 1.45 + w.y * 1.9 + w2 * 1.65)), 2.1);
  return vec3(t1, t2, crest);
}
vec3 sky(float t) {
  if (t > 1.0) {
    float cap = mix(0.985, 0.9, uDark);
    float boost = mix(0.025, 0.035, uDark);
    float chroma = mix(1.25, 1.2, uDark);
    return mix(uSky3, vec3(min(uSky3.x + boost, cap), uSky3.yz * chroma), min((t - 1.0) / 0.3, 1.0));
  }
  t = max(t, 0.0);
  if (t < 0.34) return mix(uSky0, uSky1, t / 0.34);
  if (t < 0.68) return mix(uSky1, uSky2, (t - 0.34) / 0.34);
  return mix(uSky2, uSky3, (t - 0.68) / 0.32);
}
vec3 oklabToLinear(vec3 lab) {
  float l_ = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m_ = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s_ = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;
  vec3 lms = vec3(l_ * l_ * l_, m_ * m_ * m_, s_ * s_ * s_);
  return vec3(
    4.0767416621 * lms.x - 3.3077115913 * lms.y + 0.2309699292 * lms.z,
    -1.2684380046 * lms.x + 2.6097574011 * lms.y - 0.3413193965 * lms.z,
    -0.0041960863 * lms.x - 0.7034186147 * lms.y + 1.7076147010 * lms.z
  );
}
vec3 linearToSrgb(vec3 c) {
  vec3 lo = 12.92 * c;
  vec3 hi = 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
  return mix(lo, hi, step(vec3(0.0031308), c));
}
void main() {
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec3 parts = uSeedMix < 0.999
    ? mix(silkParts(aspect, uPrevSeed), silkParts(aspect, uSeed), uSeedMix)
    : silkParts(aspect, uSeed);
  float sunX = clamp(uSunX - uParallax.x * 0.06, -0.1, 1.1);
  vec2 d = (vUv - vec2(sunX, -0.05)) * vec2(aspect * 0.45, 1.0);
  float base = (1.0 - vUv.y) * 0.86 + (vUv.x - 0.5) * uHorizonTilt + uLift + uParallax.y * 0.015 + 0.07 * exp(-dot(d, d) * 2.5);
  float warp = (0.2 * (parts.x - 0.5) + 0.08 * (parts.y - 0.5)) * mix(0.8, 1.6, 1.0 - vUv.y);
  vec3 lab = sky(base + warp);
  float crestL = mix(0.05, 0.055, uDark);
  float crestChroma = mix(0.55, 0.62, uDark);
  float crestMix = mix(0.55, 0.5, uDark);
  float crestCap = mix(0.985, 0.92, uDark);
  lab = mix(lab, vec3(min(lab.x + crestL, crestCap), lab.yz * crestChroma), parts.z * crestMix);

  if (uSweep > 0.001 && uSweep < 0.999) {
    vec2 p = vec2((vUv.x - 0.5) * aspect, vUv.y - 0.5);
    float tiltRad = 0.52 + clamp(uAngle * uSweepDir * 0.16, -0.08, 0.08);
    vec2 dir = vec2(uSweepDir * cos(tiltRad), -sin(tiltRad));
    float halfSpan = abs(dir.x) * 0.5 * aspect + abs(dir.y) * 0.5;
    float silkWarp = (parts.x - 0.5) * 0.42 + (parts.y - 0.5) * 0.18;
    float center = mix(-halfSpan - 0.45, halfSpan + 0.45, uSweep);
    float dist = (dot(p, dir) + silkWarp) - center;
    float width = dist > 0.0 ? 0.62 : 0.95;
    float veil = exp(-(dist * dist) / (2.0 * width * width));
    float core = exp(-(dist * dist) / (2.0 * 0.44 * 0.44));
    float env = smoothstep(0.0, 0.18, uSweep) * (1.0 - smoothstep(0.62, 1.0, uSweep));
    float aura = veil * env;
    float sheen = core * (0.28 + 0.92 * parts.z) * env;
    float topRim = smoothstep(0.955, 1.0, vUv.y) * core * env;
    float headroom = mix(
      0.32 + 1.35 * max(0.0, 1.0 - lab.x),
      0.45 + 1.0 * max(0.0, 0.92 - lab.x),
      uDark
    );
    float liftL =
      (aura * mix(0.048, 0.06, uDark) + sheen * mix(0.032, 0.04, uDark)) * headroom +
      topRim * mix(0.032, 0.055, uDark);
    lab.x = min(lab.x + liftL, mix(0.99, 0.91, uDark));
    vec2 glowChroma = uSky3.yz * mix(0.62, 0.68, uDark);
    lab.yz = mix(lab.yz, glowChroma, clamp(aura * 0.12 + sheen * 0.1, 0.0, 0.2));
  }

  if (uDissolve > 0.5) {
    float y = (1.0 - vUv.y) / (1.0 - uDissolveInset);
    if (uDark > 0.5) {
      float vFade = pow(1.0 - smoothstep(0.02, 1.0, y), 1.72);
      float radial = 1.0 - smoothstep(0.58, 1.08, length(vec2((vUv.x - 0.5) * 1.45, y * 0.94)));
      float cornerSoft = mix(1.0, mix(0.34, 1.0, radial), smoothstep(0.2, 0.8, y));
      float dissolveFade = vFade * cornerSoft * 0.62;
      vec3 richLab = vec3(lab.x, lab.yz * 1.16);
      lab = mix(uCanvasLab, richLab, dissolveFade);
    } else {
      float dissolveFade = pow(1.0 - smoothstep(0.22, 1.0, y), 1.65);
      lab = mix(uCanvasLab, lab, dissolveFade);
    }
  }

  float grain = (h12(gl_FragCoord.xy) - 0.5) * mix(0.016, 0.013, uDark);
  lab.x = clamp(lab.x + grain, 0.0, 1.0);
  vec3 srgb = linearToSrgb(oklabToLinear(lab));
  gl_FragColor = vec4(clamp(srgb, 0.0, 1.0), 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error("shader: " + log);
  }
  return sh;
}

const labStops = (cfg: SkyCfg, dark: boolean): LabStop[] =>
  (dark ? cfg.dark : cfg.light).map((s) => {
    const r = (s[2] * Math.PI) / 180;
    return [s[0], s[1] * Math.cos(r), s[1] * Math.sin(r)] as LabStop;
  });

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* last hero state, kept across route changes to morph + sweep like cuvii */
let pendingSky: { chapter: string; dark: boolean; cfg: SkyCfg; timestamp: number } | null = null;

export default function HeroSky({ chapter = "typography", dissolve = false }: { chapter?: string; dissolve?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const key = chapter === "" ? "intro" : chapter;
  const cfg = skyFor(key);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !cfg) return;
    const gl = (canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false }) ||
      canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    if (!gl) return;

    let prog: WebGLProgram;
    try {
      prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link");
    } catch (e) {
      return; // CSS gradient stays as fallback
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const U = {
      res: u("uRes"), sky0: u("uSky0"), sky1: u("uSky1"), sky2: u("uSky2"), sky3: u("uSky3"),
      seed: u("uSeed"), prevSeed: u("uPrevSeed"), seedMix: u("uSeedMix"),
      angle: u("uAngle"), tilt: u("uHorizonTilt"), sunX: u("uSunX"), lift: u("uLift"),
      dark: u("uDark"), sweep: u("uSweep"), sweepDir: u("uSweepDir"), parallax: u("uParallax"),
      dissolve: u("uDissolve"), inset: u("uDissolveInset"), canvasLab: u("uCanvasLab"),
    };

    const state = {
      w: 0, h: 0, dark: false, px: 0, py: 0, tx: 0, ty: 0, raf: 0, visible: true,
      /* animated sky state */
      stops: labStops(cfg, false) as LabStop[],
      seed: cfg.seed, prevSeed: cfg.seed, seedMix: 1,
      angle: cfg.angle, tilt: cfg.tilt, sunX: cfg.sunX, lift: cfg.lift,
      sweep: 0, sweepDir: 1,
      dissolve: false, inset: 0,
    };

    const readDark = () => document.documentElement.dataset.theme === "dark";
    state.dark = readDark();
    state.stops = labStops(cfg, state.dark);

    const draw = () => {
      state.raf = 0;
      if (!state.w || !state.h) return;
      gl.viewport(0, 0, state.w, state.h);
      gl.uniform2f(U.res, state.w, state.h);
      [U.sky0, U.sky1, U.sky2, U.sky3].forEach((ul, i) => gl.uniform3f(ul, state.stops[i][0], state.stops[i][1], state.stops[i][2]));
      gl.uniform1f(U.seed, state.seed);
      gl.uniform1f(U.prevSeed, state.prevSeed);
      gl.uniform1f(U.seedMix, state.seedMix);
      gl.uniform1f(U.angle, state.angle);
      gl.uniform1f(U.tilt, state.tilt);
      gl.uniform1f(U.sunX, state.sunX);
      gl.uniform1f(U.lift, state.lift);
      gl.uniform1f(U.dark, state.dark ? 1 : 0);
      gl.uniform1f(U.sweep, state.sweep);
      gl.uniform1f(U.sweepDir, state.sweepDir);
      gl.uniform2f(U.parallax, state.px, state.py);
      gl.uniform1f(U.dissolve, state.dissolve ? 1 : 0);
      gl.uniform1f(U.inset, state.inset);
      const bg = state.dark ? [0.205, 0, 0] : [1, 0, 0];
      gl.uniform3f(U.canvasLab, bg[0], bg[1], bg[2]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const schedule = () => {
      if (!state.raf && state.visible) state.raf = requestAnimationFrame(draw);
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      let w = Math.round(r.width * dpr);
      let h = Math.round(r.height * dpr);
      const cap = 1600;
      if (Math.max(w, h) > cap) {
        const k = cap / Math.max(w, h);
        w = Math.max(1, Math.round(w * k));
        h = Math.max(1, Math.round(h * k));
      }
      if (w === state.w && h === state.h) return;
      state.w = w;
      state.h = h;
      state.dissolve = dissolve;
      state.inset = Math.min(0.9, 36 / Math.max(r.height, 1));
      canvas.width = w;
      canvas.height = h;
      schedule();
    };
    resize();

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hero = canvas.parentElement;

    /* ---- chapter-switch transition: morph sky + light sweep (cuvii: 680ms, morph 440ms) ---- */
    let sweepRaf = 0;
    const prev = pendingSky;
    pendingSky = null;
    if (prev && prev.chapter !== key && prev.dark === state.dark && performance.now() - prev.timestamp < 1500 && !reduce.matches) {
      const from = prev.cfg;
      const fromStops = labStops(from, state.dark);
      const toStops = labStops(cfg, state.dark);
      const dir = Math.abs(cfg.sunX - from.sunX) > 0.04 ? Math.sign(cfg.sunX - from.sunX) : 1;
      state.prevSeed = from.seed;
      state.seed = cfg.seed;
      state.sweepDir = dir;
      const t0 = performance.now();
      const DUR = 680, MORPH = 440;
      const step = (now: number) => {
        const e = Math.min(1, (now - t0) / DUR);
        const n = 1 - Math.pow(1 - Math.min(1, e * (MORPH / DUR)), 3);
        state.stops = toStops.map((s, i) => [lerp(fromStops[i][0], s[0], n), lerp(fromStops[i][1], s[1], n), lerp(fromStops[i][2], s[2], n)] as LabStop);
        state.angle = lerp(from.angle, cfg.angle, n);
        state.tilt = lerp(from.tilt, cfg.tilt, n);
        state.sunX = lerp(from.sunX, cfg.sunX, n);
        state.lift = lerp(from.lift, cfg.lift, n);
        state.seedMix = n;
        state.sweep = 0.5 - 0.5 * Math.cos(Math.PI * Math.pow(Math.min(1, Math.max(0, e)), 0.82));

        if (e >= 1) {
          state.sweep = 0;
          state.seedMix = 1;
          state.stops = toStops;
          state.angle = cfg.angle; state.tilt = cfg.tilt; state.sunX = cfg.sunX; state.lift = cfg.lift;
        }
        draw();
        if (e < 1) sweepRaf = requestAnimationFrame(step);
      };
      sweepRaf = requestAnimationFrame(step);
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || reduce.matches) return;
      const r = canvas.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      state.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * -1.4));
      state.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 1.4));
      const tick = () => {
        state.px += (state.tx - state.px) * 0.16;
        state.py += (state.ty - state.py) * 0.16;
        draw();
        if (Math.abs(state.tx - state.px) > 0.002 || Math.abs(state.ty - state.py) > 0.002) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const onPointerLeave = () => {
      state.tx = 0;
      state.ty = 0;
      const tick = () => {
        state.px += (0 - state.px) * 0.16;
        state.py += (0 - state.py) * 0.16;
        draw();
        if (Math.abs(state.px) > 0.002 || Math.abs(state.py) > 0.002) requestAnimationFrame(tick);
        else { state.px = 0; state.py = 0; draw(); }
      };
      requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (reduce.matches) return;
      const r = canvas.getBoundingClientRect();
      const vh = Math.max(window.innerHeight || 1, 1);
      if (r.bottom <= 0 || r.top >= vh) return;
      const n = Math.max(-1, Math.min(1, (vh * 0.28 - r.top) / (vh * 0.55)));
      state.py = n * -0.85;
      state.px = n * 0.55;
      schedule();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver((entries) => {
      state.visible = entries[entries.length - 1].isIntersecting;
      if (state.visible) schedule();
    });
    io.observe(canvas);
    const mo = new MutationObserver(() => {
      const d = readDark();
      if (d !== state.dark) {
        state.dark = d;
        state.stops = labStops(cfg, d);
        schedule();
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    hero?.addEventListener("pointermove", onPointerMove, { passive: true });
    hero?.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      /* remember what the sky looked like so the next page can sweep from it */
      pendingSky = { chapter: key, dark: state.dark, cfg, timestamp: performance.now() };
      if (state.raf) cancelAnimationFrame(state.raf);
      if (sweepRaf) cancelAnimationFrame(sweepRaf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      hero?.removeEventListener("pointermove", onPointerMove);
      hero?.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [cfg, key, dissolve]);

  if (!cfg) return null;
  return <canvas ref={canvasRef} className="hero-sky-canvas" aria-hidden="true" />;
}
