<p align="center">
  <img src="assets/readme/hero-devices.jpg" width="1200" alt="Notan 首页在笔记本、平板与手机上的样子" />
</p>

<p align="center">
  <img src="assets/readme/home-light.png" width="49%" alt="Notan 首页（浅色）" />
  <img src="assets/readme/home-dark.png" width="49%" alt="Notan 首页（深色）" />
</p>

<h1 align="center">Notan</h1>

<p align="center">
  <b>以排版为先的笔记与博客主题。</b><br />
  笔记、博客、絮语、书架、友链与搜索——Next.js App Router + MDX，一份 YAML 配置驱动。
</p>

<p align="center">
  <a href="https://notan.jask.dev">线上</a> ·
  <a href="#功能">功能</a> ·
  <a href="#开始">开始</a> ·
  <a href="#配置">配置</a> ·
  <a href="#内容">内容</a> ·
  <a href="#本地控制台">控制台</a> ·
  <a href="#命令">命令</a> ·
  <a href="#目录结构">目录结构</a> ·
  <a href="#部署">部署</a> ·
  <a href="#路线图">路线图</a> ·
  <a href="#贡献">贡献</a> ·
  <a href="#许可">许可</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/MDX-3-F9ACD3" alt="MDX 3" />
  <img src="https://img.shields.io/badge/License-MIT-2F3741" alt="License: MIT" />
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.zh.md">简体中文</a>
</p>

Notan 是一个以排版为先的个人内容站主题：章节式的设计笔记、按年归档的博客、短句流「絮语」、书架、友链，加上一套自己的设计系统（Token、字体造型、动效与排版细节）。暖白纸面、近黑文字、单一强调色，字体全部本地自托管，不依赖第三方 CDN；没有数据库，所有可调的东西都在一份 `site.config.yaml` 和几个 Markdown 文件里。

## 功能

**笔记**

- 章节数据驱动：`content/notes/<slug>.mdx` 一章一篇；没有文件的章节自动显示空状态和「催更」按钮，不会出现半成品页面
- 侧栏章节导航；桌面右侧刻度 TOC（跟随文章栏滚动）；移动端悬浮胶囊顶栏 + 章节面板
- 章节封面：WebGL 天空——每章一套 4-stop OKLCH 色、丝绸噪声与渐变溶解，切换章节时有一道流光
- 排版 dock：预设 / 字体 / 参数 / 断行 / 辅助线，自定义滑杆与 number-flow 数字

**博客**

- `/blog/` 只列当年文章，早期文章收进 `/blog/archived/` 并带「已归档」提示
- MDX 正文：Shiki 高亮代码块（亮/暗双主题、语言标签、复制按钮、行号）、表格、任务列表、Callout（note / tip / warning）、图片 figure 与双图 gallery、`<details>` 折叠、删除线、`<mark>` 高亮、脚注
- 文末上一篇 / 下一篇、参考资料列表、点赞（点踩按钮会躲鼠标）
- 每页独立 `<title>` / description / canonical / Open Graph / Twitter 元数据；`sitemap.xml`、`robots.txt`、`llms.txt`

**絮语**

- `/bits/` 短句流，按年份筛选；`npm run new:bit -- "一句话"` 自动生成 id 与当天日期

**书架**

- `/books/` 分「在读 / 读过 / 想读」三组；`favorite: true` 的书单独排在顶部「最喜欢的书」（黄色马克笔高亮）
- 没有封面图时用字体封面（章节色板取色的书脊 + 衬线标题）；`npm run covers` 可从 Open Library 抓真实封面

**首页**

- 统计行（章 / 篇 / 条 / 字数 / 最近更新）、「最近」、章节地图（序号 + 章节色 + 已写 ✓ / 待写 ⋯）
- GitHub 活跃度热力图：读公开贡献数据（`/api/contributions/`，无 token，服务端缓存 6h）
- 在读 / 在用、我的旅程
- 居住地：maplibre-gl + CARTO 底图，中文标注，亮/暗主题自动换底图；右上角一行天气（Open-Meteo，图标 + 天气 + 温度）
- 页脚：版权 + RSS，可选备案信息（ICP / 公安备案号 + 官方徽章）

**外观与交互**

- 亮 / 暗主题（`prefers-color-scheme` + localStorage），切换走 View Transition 圆形扩散
- 玻璃顶栏（滚动时收成胶囊，移动端回到普通顶栏）、页面入场过渡、自定义滚动条、页脚粘底
- 搜索页 `/search/`（构建期索引，无外部服务）、友链页 `/friends/`（favicon 自动获取，悬停可看网站截图）

## 开始

需要 **Node 20+**（推荐 22）。

```bash
git clone <本仓库> my-site
cd my-site
npm install
npm run dev        # http://localhost:8103

npm run build && npm start
```

构建时用 `SITE_URL` 指定站点地址（用于 canonical、Open Graph、sitemap、RSS 里的绝对链接）：

```bash
SITE_URL=https://your.domain npm run build
SITE_URL=https://your.domain npm run check:prod-artifacts
```

不设置时会用占位域名并在构建时警告。`npm run check:prod-artifacts` 会校验 sitemap / robots / 文章页 canonical 与 og:url。

## 配置

站点配置都在根目录的 `site.config.yaml`：

```yaml
theme:
  name: Notan
  description: 以排版为先的笔记与博客主题

site:
  title: Notan
  description: 记录对界面与设计的思考。
  since: 2026
  author: Notan
  langSwitch: false     # 顶栏语言切换按钮（多语言未做，默认关闭）

nav:                    # 顶栏中间导航
  - { text: 笔记, href: /notes/ }
  - { text: 博客, href: /blog/ }
  - { text: 絮语, href: /bits/ }
  - { text: 友链, href: /friends/ }
  - { text: 书架, href: /books/ }

footer:
  copyright: "© Notan since 2026"
  links:                # 页脚右侧链接（text / href / icon: rss|mail|link）
    - { text: RSS, href: /rss.xml, icon: rss }
  meta:                 # 第二行小字
    - { text: 隐私政策与服务条款, href: /legal/ }
  beian:                # 可选；填了才显示
    icp: { text: "", href: "" }    # href 留空 → https://beian.miit.gov.cn/
    mps: { text: "", href: "" }    # href 留空 → 按备案号数字自动拼 recordcode 链接

home:
  title: 设计笔记
  now: 正在整理 Notan 主题的文档与示例。
  bio: [把界面拆开，讲清楚每个决定。]
  journey:
    - { when: 2024 — 现在, title: 独立开发者, place: 设计系统 · 内容站 }
  about: [这是一份持续更新的设计笔记……]
  shelf:                # 在读 / 在用
    - { label: 在读, items: ["Robert Bringhurst《The Elements of Typographic Style》"] }
  links:                # 「开始阅读」旁的社交链接
    - { text: GitHub, href: https://github.com/…, icon: github }
  place:                # 居住地 + 天气
    { city: 杭州, lat: 30.2741, lng: 120.1551 }

books:
  - { title: The Elements of Typographic Style, author: Robert Bringhurst, status: reading, year: 1992, favorite: true, cover: /books/elements-of-typographic-style.jpg }

toc: { gap: 26, edge: 70 }
bits: { years: 2 }
feedback: { blockDislike: true }

friends:
  - { name: Example, url: https://example.com/, desc: 一条示例友链。 }

analytics:
  umami: { src: https://…/script.js, websiteId: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx }
  ga4: ""
  clarity: ""
```

| 字段 | 作用 |
| :--- | :--- |
| `site.*` | 站点名、描述、起始年、作者署名、顶栏语言按钮开关 |
| `nav` | 顶栏导航 |
| `footer` | 版权、链接（带图标）、第二行小字、ICP / 公安备案 |
| `home.*` | 首页全部文案、在读 / 在用、社交链接、居住地坐标 |
| `books` | 书架条目（`status`: reading / read / want） |
| `friends` | 友链 |
| `toc` | 右侧刻度目录与文章栏间距、距视口右缘留白 |
| `analytics` | Umami / GA4 / Clarity，留空不加载 |

改完 `site.config.yaml` 重新构建生效。`GITHUB_USERNAME`（环境变量）决定 GitHub 活跃度热力图显示的账号，默认 `octocat`。

**无需重新构建的运行时项**：在 `/admin` 对应标签页保存后，写入 `content/*.json` 并立即生效——

- `content/place.json` — 居住地 / 天气（`/admin` 「地点」可按城市名查坐标）
- `content/beian.json` — 页脚 ICP / 公安备案号

## 内容

### 博客文章 `content/blog/*.mdx`

```mdx
---
title: 文章标题
date: 2026-12-20
category: 指南
excerpt: 列表页显示的一句话摘要。
---

正文从这里开始……
```

### 笔记章节 `content/notes/*.mdx`

slug 对应 `lib/chapters.ts` 里的章节表；写法与博客一样（Markdown + MDX，共用同一套渲染管线）。把文件删掉，该章就回到空状态。

### 絮语 `content/bits.json`

```json
{ "id": "b-007", "date": "2026-12-27", "text": "一句短句。" }
```

也可以用 `npm run new:bit -- "一句话的观察或想法"` 自动插到最前。

### 本地字体

`public/fonts/` 自托管：GenRyuMin2（衬线正文）、霞鹜文楷 GB（LXGW WenKai GB）、朱雀仿宋（Zhuque Fangsong），无需联网。

## 本地控制台

`/admin` 只有本地 / 内网能访问（loopback、`192.168.*`、`10.*`、`172.16–31.*`；其他 Host 一律 404；设 `ADMIN_ENABLED=1` 放开）：

| 标签页 | 读写 |
| :--- | :--- |
| 站点配置 | `site.config.yaml`（重新构建生效） |
| 文章 | `content/blog/<slug>.mdx`（重新构建生效） |
| 絮语 | `content/bits.json`（重新构建生效） |
| 地点（居住地 / 天气） | `content/place.json` · 即时生效 |
| 备案（ICP / 公安） | `content/beian.json` · 即时生效 |

保存直接写回仓库文件，可用 git diff 回滚。

## 命令

| 命令 | 作用 |
| :--- | :--- |
| `npm run dev` | 开发服务器 `http://localhost:8103` |
| `npm run build` / `npm start` | 构建 / 启动生产服务器（端口 8103） |
| `npm run cf:build` / `npm run cf:deploy` | 构建 / 部署到 Cloudflare Workers（OpenNext） |
| `npm run check:prod-artifacts` | 校验 sitemap / robots / canonical / og:url |
| `npm run new:bit -- "…"` | 新增一条絮语 |
| `npm run favicons` | 抓取友链站点 favicon 到 `public/friends/<host>.png` |
| `npm run covers` | 从 Open Library 抓书架封面到 `public/books/<slug>.jpg` |

## 目录结构

```text
notan/
├── site.config.yaml            # 主题配置（唯一真相源）
├── app/
│   ├── page.tsx                # 首页
│   ├── notes/                  # 笔记首页 + /notes/[slug]/
│   ├── blog/                   # 当年文章 + /blog/[slug]/ + /blog/archived/
│   ├── bits/                   # 絮语
│   ├── books/                  # 书架
│   ├── friends/                # 友链
│   ├── search/                 # 搜索
│   ├── legal/                  # 隐私政策与服务条款
│   ├── admin/                  # 本地控制台
│   ├── api/                    # admin/* · place · beian · geocode · weather · contributions
│   ├── rss.xml/ blog/rss.xml/ notes/rss.xml/ bits/rss.xml/
│   ├── sitemap.ts · robots.ts · manifest.ts
│   ├── not-found.tsx · favicon.ico · icon.png · apple-icon.png
│   └── globals.css             # 全站样式（design tokens 在顶部）
├── components/                 # SiteHeader · SiteFooter · HeroSky · TypographyDock · TocTicks ·
│                               # CodePre · CalloutQuote · LikeRow · DislikeDodge · GithubActivity ·
│                               # LocationMap · Weather · BeianInfo · ThemeToggle …
├── lib/                        # siteConfig · place · beian · posts · noteDocs · mdx ·
│                               # remarkCallout · rehypeFigure · toc · search · searchIndex · seo · rss
├── content/
│   ├── blog/*.mdx
│   ├── notes/*.mdx
│   └── bits.json
├── public/                     # 字体、封面、友链 favicon、书籍封面、llms.txt、地图 worker
├── scripts/                    # check-prod-artifacts · new-bit · fetch-favicons · fetch-book-covers
└── assets/readme/              # README 图片
```

### 地图的一个注记

`public/maplibre-gl-worker.mjs` 是从 `node_modules/maplibre-gl/dist/` 拷出来的 worker 文件，`LocationMap` 通过 `setWorkerUrl` 指过去。CARTO 底图样式默认取 `name:en`，这里在加载样式 JSON 时把字段换成 `name:zh-Hans`，所以标注是中文。

## 部署

<p align="center">
  <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Frespectevery01%2Fnotan"><img src="https://vercel.com/button" alt="Deploy with Vercel" height="32" /></a>
  <a href="https://deploy.workers.cloudflare.com/?url=https%3A%2F%2Fgithub.com%2Frespectevery01%2Fnotan"><img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare" height="32" /></a>
</p>

### 自托管（Node）

```bash
SITE_URL=https://your.domain npm run build
npm start        # 监听 0.0.0.0:8103
```

站点用 systemd 常驻，反向代理到 8103 端口即可；`/admin` 控制台在这一模式下可用（仅本地 / 内网访问）。

### Cloudflare Workers

仓库已带 OpenNext（`@opennextjs/cloudflare`）配置：`wrangler.jsonc` + `open-next.config.ts`。

```bash
npx wrangler login          # 或设置 CLOUDFLARE_API_TOKEN
npm run cf:build            # opennextjs-cloudflare build
npm run cf:deploy           # opennextjs-cloudflare deploy
```

- 站点是 SSG，用 `staticAssetsIncrementalCache` 把预渲染页面直接放 Workers Static Assets，Worker 只跑 `/api/*`
- 把 `wrangler.jsonc` 的 `vars.SITE_URL` 与 `routes` 自定义域名改成你自己的
- Worker 名 `notan`，不绑定 D1 / KV / R2，与其他项目完全隔离
- `/admin` 的后台写入依赖本地文件系统，Worker 上不可用（Host 校验本就会拒绝非本地来源）
- `next.config.mjs` 会把居住地 / 备案信息打包进 `process.env.NOTAN_BOOT`，供没有文件系统的运行环境读取

线上：https://notan.jask.dev

### Vercel

直接把仓库导入 Vercel 即可——它会识别 Next.js 并用 `npm run build` 构建。绑了自定义域名就在环境变量里设 `SITE_URL`；不设时构建会回退到 `VERCEL_PROJECT_PRODUCTION_URL`。`/admin` 在生产环境不可用（host 校验），运行时 `content/*.json` 覆盖也在构建期固化，改完 `site.config.yaml` 重新部署即可。

## 路线图

**已完成**

- [x] 笔记章节：数据驱动 MDX、空状态、侧栏、刻度 TOC、WebGL 封面天空、排版 dock
- [x] 博客：当年 + 归档、Shiki 代码块、Callout、figure / gallery、脚注、任务列表
- [x] 絮语、书架（最喜欢的书、真实封面）、友链（favicon、悬停截图）
- [x] 构建期搜索索引 + 键盘导航
- [x] 首页：统计、章节地图、GitHub 活跃度热力图、居住地地图 + 天气
- [x] 亮 / 暗主题 View Transition、页面过渡、玻璃胶囊顶栏
- [x] 配置驱动 + 运行时覆盖（地点 / 备案）
- [x] 页脚 ICP / 公安备案
- [x] SEO / GEO：metadata、canonical、OG / Twitter、sitemap、robots、llms.txt、RSS ×4
- [x] Favicon 套装（ico / png / apple-icon）与 web manifest
- [x] Cloudflare Workers（OpenNext）部署，域名 notan.jask.dev
- [x] 移动端适配到 390px

**待办**

- [ ] 无障碍修整：faint 文字 / callout 标题 / 代码 token 对比度；搜索框 focus ring；44px 触控目标；任务列表复选框 label；hero 标题对比度
- [ ] 多语言：翻译 + 可用的语言切换（`site.langSwitch` 已接线但没有译文）
- [ ] 非本地部署的 admin 鉴权
- [ ] 评论（giscus 或自建）
- [ ] 每篇文章单独生成 OG 图
- [ ] 搜索：Cmd / Ctrl + K 快捷键与模糊匹配
- [ ] 文章图片灯箱
- [ ] `/blog/` 与 `/bits/` 分页

## 贡献

先读 [CONTRIBUTING.zh.md](CONTRIBUTING.zh.md) —— 里面写了本地启动、PR 前的检查，以及让主题保持配置驱动、排版优先的几条约定。简短版：任何视觉改动先开 issue，一个 PR 只做一件事，改文档时中英 README 一起更，提交前跑 `npm run build`。

## 许可

[MIT](./LICENSE)
