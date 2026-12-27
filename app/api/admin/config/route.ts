import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { parse } from "yaml";

function isLocalHost(req: NextRequest): boolean {
  const host = (req.headers.get("host") || "").split(":")[0].replace(/^\[|\]$/g, "");
  if (process.env.ADMIN_ENABLED === "1") return true;
  if (process.env.NODE_ENV !== "production") return true;
  return host === "localhost" || host === "127.0.0.1" || host === "::1" || host.startsWith("192.168.") || host.startsWith("10.") || /^172\.(1[6-9]|2\d|3[01])\./.test(host);
}

const file = () => path.join(process.cwd(), "site.config.yaml");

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
    const parsed = parse(body.content);
    if (!parsed || typeof parsed !== "object") throw new Error("YAML 根节点必须是对象");
  } catch (e) {
    return NextResponse.json({ ok: false, error: "YAML 解析失败：" + String(e) }, { status: 400 });
  }
  fs.writeFileSync(file(), body.content, "utf8");
  return NextResponse.json({ ok: true });
}
