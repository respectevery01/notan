import { NextResponse } from "next/server";
import { getBeian } from "../../../lib/beian";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ ok: true, beian: getBeian() }, { headers: { "Cache-Control": "no-store" } });
}
