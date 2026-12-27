// Per-chapter sky palette + shader params (values observed from cuvii.dev).
export type SkyCfg = {
  seed: number; angle: number; tilt: number; sunX: number; lift: number;
  light: [number, number, number][]; dark: [number, number, number][];
};
export const CHAPTER_SKY: Record<string, SkyCfg> = {
  "intro": { seed: 1.2, angle: 0.38, tilt: 0.08, sunX: 0.6, lift: 0.16,
    light: [[0.8, 0.045, 305.0], [0.86, 0.035, 320.0], [0.905, 0.025, 345.0], [0.93, 0.095, 75.0]], dark: [[0.6, 0.042, 305.0], [0.69, 0.033, 320.0], [0.77, 0.024, 345.0], [0.84, 0.088, 75.0]] },
  "tokens": { seed: 2.7, angle: -0.36, tilt: 0.16, sunX: 0.88, lift: 0.04,
    light: [[0.67, 0.092, 252.0], [0.77, 0.068, 242.0], [0.865, 0.036, 228.0], [0.945, 0.024, 205.0]], dark: [[0.52, 0.084, 252.0], [0.64, 0.062, 242.0], [0.748, 0.033, 228.0], [0.842, 0.022, 205.0]] },
  "color": { seed: 3.9, angle: 0.42, tilt: -0.15, sunX: 0.12, lift: 0.12,
    light: [[0.64, 0.085, 228.0], [0.76, 0.06, 245.0], [0.88, 0.035, 355.0], [0.895, 0.125, 38.0]], dark: [[0.505, 0.078, 228.0], [0.635, 0.055, 245.0], [0.755, 0.032, 355.0], [0.822, 0.114, 38.0]] },
  "typography": { seed: 12.5, angle: -0.38, tilt: 0.1, sunX: 0.7, lift: 0.07,
    light: [[0.7, 0.018, 265.0], [0.79, 0.014, 250.0], [0.875, 0.02, 75.0], [0.935, 0.048, 72.0]], dark: [[0.54, 0.016, 265.0], [0.652, 0.013, 250.0], [0.752, 0.018, 75.0], [0.838, 0.044, 72.0]] },
  "icons": { seed: 6.4, angle: 0.34, tilt: -0.12, sunX: 0.2, lift: 0.05,
    light: [[0.67, 0.088, 296.0], [0.775, 0.068, 312.0], [0.865, 0.048, 332.0], [0.93, 0.056, 352.0]], dark: [[0.522, 0.08, 296.0], [0.642, 0.062, 312.0], [0.748, 0.044, 332.0], [0.835, 0.051, 352.0]] },
  "components": { seed: 7.6, angle: -0.3, tilt: 0.18, sunX: 0.9, lift: 0.04,
    light: [[0.72, 0.086, 74.0], [0.8, 0.07, 82.0], [0.88, 0.048, 90.0], [0.952, 0.03, 98.0]], dark: [[0.552, 0.078, 74.0], [0.66, 0.064, 82.0], [0.758, 0.044, 90.0], [0.848, 0.028, 98.0]] },
  "information-architecture": { seed: 10.1, angle: -0.34, tilt: 0.14, sunX: 0.82, lift: 0.05,
    light: [[0.66, 0.038, 205.0], [0.76, 0.028, 212.0], [0.855, 0.016, 225.0], [0.935, 0.012, 240.0]], dark: [[0.515, 0.035, 205.0], [0.635, 0.025, 212.0], [0.742, 0.015, 225.0], [0.838, 0.011, 240.0]] },
  "layout": { seed: 11.3, angle: 0.32, tilt: -0.25, sunX: 0.06, lift: 0.065,
    light: [[0.66, 0.068, 236.0], [0.755, 0.046, 250.0], [0.882, 0.026, 70.0], [0.932, 0.12, 85.0]], dark: [[0.515, 0.063, 236.0], [0.632, 0.042, 250.0], [0.758, 0.024, 70.0], [0.84, 0.11, 84.0]] },
  "wording": { seed: 13.7, angle: 0.36, tilt: 0.12, sunX: 0.72, lift: 0.06,
    light: [[0.715, 0.058, 14.0], [0.79, 0.046, 24.0], [0.875, 0.028, 35.0], [0.925, 0.088, 76.0]], dark: [[0.548, 0.054, 14.0], [0.654, 0.042, 24.0], [0.754, 0.026, 35.0], [0.836, 0.082, 74.0]] },
  "feedback": { seed: 14.9, angle: -0.32, tilt: -0.18, sunX: 0.1, lift: 0.0,
    light: [[0.695, 0.092, 356.0], [0.79, 0.068, 348.0], [0.875, 0.046, 6.0], [0.938, 0.052, 24.0]], dark: [[0.538, 0.084, 356.0], [0.652, 0.062, 348.0], [0.754, 0.042, 6.0], [0.84, 0.048, 24.0]] },
  "motion": { seed: 5.8, angle: -0.48, tilt: 0.05, sunX: 0.55, lift: 0.09,
    light: [[0.69, 0.078, 150.0], [0.785, 0.062, 140.0], [0.875, 0.046, 122.0], [0.942, 0.082, 98.0]], dark: [[0.532, 0.071, 150.0], [0.648, 0.056, 140.0], [0.752, 0.042, 122.0], [0.842, 0.075, 98.0]] },
};

function hashStr(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Preset sky palette, or a deterministic pseudo-random cover derived from the
 * chapter slug when no preset exists — new / content-less chapters still get one.
 */
export function skyFor(key: string): SkyCfg {
  const preset = CHAPTER_SKY[key];
  if (preset) return preset;
  const rnd = mulberry32(hashStr(key));
  const u = (a: number, b: number) => a + (b - a) * rnd();
  const h0 = u(0, 360);
  const hues = [h0, h0 + u(6, 26), h0 + u(35, 120), h0 + u(55, 150)].map((h) => ((h % 360) + 360) % 360);
  const Ll = [0.68, 0.785, 0.875, 0.935];
  const Ld = [0.525, 0.645, 0.752, 0.838];
  const r2 = (n: number) => Math.round(n * 1000) / 1000;
  const cl = [u(0.04, 0.1), u(0.03, 0.08), u(0.02, 0.05), u(0.03, 0.1)];
  const cd = [u(0.035, 0.085), u(0.028, 0.07), u(0.02, 0.045), u(0.03, 0.09)];
  return {
    seed: r2(u(1, 20)),
    angle: r2(u(-0.45, 0.45)),
    tilt: r2(u(-0.18, 0.18)),
    sunX: r2(u(0.1, 0.9)),
    lift: r2(u(0.04, 0.16)),
    light: hues.map((h, i) => [Ll[i], r2(cl[i]), r2(h)]),
    dark: hues.map((h, i) => [Ld[i], r2(cd[i]), r2(h)]),
  };
}
