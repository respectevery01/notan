import type { Metadata } from "next";
import SiteHeaderServer from "../../components/SiteHeaderServer";
import SiteFooter from "../../components/SiteFooter";
import { getSiteConfig } from "../../lib/siteConfig";
import { pageMetadata } from "../../lib/seo";

export function generateMetadata(): Metadata {
  const cfg = getSiteConfig();
  return pageMetadata({
    title: `隐私政策与服务条款 — ${cfg.site.title}`,
    description: "本站的隐私政策与服务条款：统计方式、数据存储与外链说明。",
    path: "/legal/",
  });
}

export default function LegalPage() {
  const cfg = getSiteConfig();
  const mail = cfg.home.links.find((l) => l.href.startsWith("mailto:"))?.href.replace("mailto:", "") ?? "";
  return (
    <>
      <SiteHeaderServer />
      <main className="blog-main">
        <h1 className="blog-h1">隐私政策与服务条款</h1>
        <article className="prose">
          <h2>统计</h2>
          <p>
            本站使用自托管的 Umami 以及 Google Analytics、Microsoft Clarity 做匿名访问统计。
            统计脚本会记录页面路径、来源站点、设备与浏览器信息，部分服务可能设置匿名 cookie；
            这些数据只用于了解内容效果，不用于识别个人。
          </p>
          <h2>数据存储</h2>
          <p>
            本站没有登录、评论或表单，不主动收集姓名、邮箱等个人信息。
            统计数据由 Umami、Google、Microsoft 各自的服务器处理，适用它们各自的隐私政策。
          </p>
          <h2>外部链接</h2>
          <p>文章中的外部链接会跳转到第三方站点，那些站点的隐私政策不在本站范围内。</p>
          <h2>使用说明</h2>
          <p>
            本站内容为个人学习与研究记录，转载或引用请注明出处；内容按“现状”提供，不保证完全无误。
            继续使用本站即表示你同意本页内容。
          </p>
          <h2>联系</h2>
          <p>
            如有疑问，或希望删除与本站相关的数据，请发邮件至{" "}
            {mail ? <a href={`mailto:${mail}`}>{mail}</a> : "本站邮箱"}。
          </p>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
