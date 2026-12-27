import SiteHeaderServer from "../../components/SiteHeaderServer";
import AdminClient from "./AdminClient";

export const metadata = {
  title: "控制台 — Notan",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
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
