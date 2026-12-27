#!/usr/bin/env node
/**
 * Add a new 絮语 (bit) to content/bits.json.
 * Usage: npm run new:bit -- "一句话的观察或想法"
 */
import fs from "node:fs";
import path from "node:path";

const text = process.argv.slice(2).join(" ").trim();
if (!text) {
  console.error('用法: npm run new:bit -- "絮语正文"');
  process.exit(1);
}

const file = path.join(process.cwd(), "content", "bits.json");
const bits = JSON.parse(fs.readFileSync(file, "utf8"));
if (!Array.isArray(bits)) {
  console.error("content/bits.json 必须是数组");
  process.exit(1);
}

const maxNum = bits.reduce((m, b) => {
  const n = Number(String(b.id || "").replace(/^b-/, ""));
  return Number.isFinite(n) ? Math.max(m, n) : m;
}, 0);
const id = "b-" + String(maxNum + 1).padStart(3, "0");
const d = new Date();
const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

bits.unshift({ id, date, text });
fs.writeFileSync(file, JSON.stringify(bits, null, 2) + "\n", "utf8");
console.log(`✓ 已添加絮语 ${id} (${date}) — 重新构建后生效`);
