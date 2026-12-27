import { NextResponse } from "next/server";
import { getPlace } from "../../../lib/place";

export const dynamic = "force-dynamic";

export async function GET() {
  const p = getPlace();
  if (!p) return NextResponse.json({ ok: false });
  return NextResponse.json({ ok: true, place: p }, { headers: { "Cache-Control": "no-store" } });
}
