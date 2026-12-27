import { headers } from "next/headers";
import { notFound } from "next/navigation";
import SiteHeaderServer from "../../components/SiteHeaderServer";
import AdminClient from "./AdminClient";

export const metadata = {
  title: "控制台 — Notan",
  robots: { index: false, follow: false },
};

// Same rule as the admin APIs: loopback / LAN hosts only (or ADMIN_ENABLED=1).
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|::1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/;

export default async function AdminPage() {
  const h = await headers();
  const host = (h.get("host") || "").split(":")[0].replace(/^\[|\]$/g, "");
  const local = process.env.ADMIN_ENABLED === "1" || LOCAL_HOST.test(host);
  if (!local) notFound();

  return (
    <>
      <SiteHeaderServer />
      <main className="admin-main">
        <h1 className="admin-h1">控制台</h1>
        <p className="admin-lede">本地控制台：直接编辑站点配置与文章数据文件，保存后重新构建生效。</p>
        <AdminClient />
      </main>
    </>
  );
}
