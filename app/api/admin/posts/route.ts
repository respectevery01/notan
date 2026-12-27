import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

function isLocalHost(req: NextRequest): boolean {
  const host = (req.headers.get("host") || "").split(":")[0].replace(/^\[|\]$/g, "");
  if (process.env.ADMIN_ENABLED === "1") return true;
  if (process.env.NODE_ENV !== "production") return true;
  return host === "localhost" || host === "127.0.0.1" || host === "::1" || host.startsWith("192.168.") || host.startsWith("10.") || /^172\.(1[6-9]|2\d|3[01])\./.test(host);
}

const dir = () => path.join(process.cwd(), "content", "blog");
const fileFor = (slug: string) => path.join(dir(), `${slug}.mdx`);
const slugOk = (s: string) => /^[a-z0-9][a-z0-9-]*$/.test(s);

export async function GET(req: NextRequest) {
  if (!isLocalHost(req)) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  if (!fs.existsSync(dir())) return NextResponse.json({ ok: true, files: [] });
  const files = fs
    .readdirSync(dir())
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""))
    .sort()
    .map((slug) => ({ slug, content: fs.readFileSync(fileFor(slug), "utf8") }));
  return NextResponse.json({ ok: true, files });
}

export async function POST(req: NextRequest) {
  if (!isLocalHost(req)) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  const body = (await req.json().catch(() => null)) as { slug?: string; content?: string } | null;
  if (!body || typeof body.slug !== "string" || typeof body.content !== "string") {
    return NextResponse.json({ ok: false, error: "缺少 slug 或内容" }, { status: 400 });
  }
  if (!slugOk(body.slug)) return NextResponse.json({ ok: false, error: "slug 只能用小写字母、数字和连字符" }, { status: 400 });
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(body.content);
  if (!m || !/^title:/m.test(m[1]) || !/^date:/m.test(m[1])) {
    return NextResponse.json({ ok: false, error: "开头需要 frontmatter（含 title 和 date）" }, { status: 400 });
  }
  fs.mkdirSync(dir(), { recursive: true });
  fs.writeFileSync(fileFor(body.slug), body.content.endsWith("\n") ? body.content : body.content + "\n", "utf8");
  return NextResponse.json({ ok: true });
}
