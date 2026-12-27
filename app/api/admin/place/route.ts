import { NextRequest, NextResponse } from "next/server";
import { getPlace, writePlace } from "../../../../lib/place";

function isLocalHost(req: NextRequest): boolean {
  const host = (req.headers.get("host") || "").split(":")[0].replace(/^\[|\]$/g, "");
  if (process.env.ADMIN_ENABLED === "1") return true;
  if (process.env.NODE_ENV !== "production") return true;
  return host === "localhost" || host === "127.0.0.1" || host === "::1" || host.startsWith("192.168.") || host.startsWith("10.") || /^172\.(1[6-9]|2\d|3[01])\./.test(host);
}

export async function GET(req: NextRequest) {
  if (!isLocalHost(req)) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  const place = getPlace();
  return NextResponse.json(place ? { ok: true, place } : { ok: false });
}

export async function POST(req: NextRequest) {
  if (!isLocalHost(req)) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  const body = (await req.json().catch(() => null)) as { city?: string; lat?: number; lng?: number } | null;
  if (!body || typeof body.city !== "string" || !body.city.trim() || typeof body.lat !== "number" || typeof body.lng !== "number") {
    return NextResponse.json({ ok: false, error: "需要 city / lat / lng" }, { status: 400 });
  }
  if (!Number.isFinite(body.lat) || !Number.isFinite(body.lng) || Math.abs(body.lat) > 90 || Math.abs(body.lng) > 180) {
    return NextResponse.json({ ok: false, error: "坐标超出范围" }, { status: 400 });
  }
  writePlace({ city: body.city.trim(), lat: body.lat, lng: body.lng });
  return NextResponse.json({ ok: true, place: getPlace() });
}
