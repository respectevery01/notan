import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

function isLocalHost(req: NextRequest): boolean {
  const host = (req.headers.get("host") || "").split(":")[0].replace(/^\[|\]$/g, "");
  if (process.env.ADMIN_ENABLED === "1") return true;
  if (process.env.NODE_ENV !== "production") return true;
  return host === "localhost" || host === "127.0.0.1" || host === "::1" || host.startsWith("192.168.") || host.startsWith("10.") || /^172\.(1[6-9]|2\d|3[01])\./.test(host);
}

const file = () => path.join(process.cwd(), "content", "bits.json");

export async function GET(req: NextRequest) {
  if (!isLocalHost(req)) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  const content = fs.readFileSync(file(), "utf8");
  return NextResponse.json({ ok: true, content });
}

export async function POST(req: NextRequest) {
  if (!isLocalHost(req)) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  const body = (await req.json().catch(() => null)) as { content?: string } | null;
  if (!body || typeof body.content !== "string") {
    return NextResponse.json({ ok: false, error: "missing content" }, { status: 400 });
  }
  try {
    const parsed = JSON.parse(body.content);
    if (!Array.isArray(parsed)) throw new Error("絮语数据必须是数组");
    for (const b of parsed) {
      if (!b || typeof b !== "object" || !b.id || !b.date || !b.text) throw new Error("每条絮语需要 id / date / text");
    }
  } catch (e) {
    return NextResponse.json({ ok: false, error: "JSON 解析失败：" + String(e) }, { status: 400 });
  }
  fs.writeFileSync(file(), body.content.endsWith("\n") ? body.content : body.content + "\n", "utf8");
  return NextResponse.json({ ok: true });
}
