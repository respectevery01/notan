import { NextRequest, NextResponse } from "next/server";
import { getBeian, writeBeian } from "../../../../lib/beian";
import type { Beian } from "../../../../lib/siteConfig";

function isLocalHost(req: NextRequest): boolean {
  const host = (req.headers.get("host") || "").split(":")[0].replace(/^\[|\]$/g, "");
  if (process.env.ADMIN_ENABLED === "1") return true;
  if (process.env.NODE_ENV !== "production") return true;
  return host === "localhost" || host === "127.0.0.1" || host === "::1" || host.startsWith("192.168.") || host.startsWith("10.") || /^172\.(1[6-9]|2\d|3[01])\./.test(host);
}

export async function GET(req: NextRequest) {
  if (!isLocalHost(req)) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  return NextResponse.json({ ok: true, beian: getBeian() });
}

export async function POST(req: NextRequest) {
  if (!isLocalHost(req)) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  const body = (await req.json().catch(() => null)) as Beian | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, error: "缺少备案数据" }, { status: 400 });
  }
  writeBeian(body);
  return NextResponse.json({ ok: true, beian: getBeian() });
}
