# 参与 Notan 的贡献

[English](CONTRIBUTING.md) · [简体中文](CONTRIBUTING.zh.md)

谢谢愿意花时间帮忙。Notan 是一个小而有主见的主题，承诺很窄：一个以排版为先的 Next.js 个人站，写作者改一份 YAML 和几个 Markdown 文件就能跑起来。下面的大部分规则都来自这个承诺，不是官僚主义。

## 可以做些什么

- **报 bug。** 开 issue 时带上页面地址、预期结果和实际结果。贴一张控制台报错或布局错乱的截图能省一轮来回。
- **提需求。** 说清楚你想发布什么、现在的模板卡在哪里。如果答案是「再加一个配置项」，请说它应该放在哪个文件里。
- **改文档。** 看不懂的文档就是 bug。README 有中英两份（`README.md`、`README.zh.md`）——过时或缺失的翻译随时欢迎。
- **发 PR。** 保持聚焦：一个 PR 只做一件事。

## 动手之前

- **任何视觉改动先开 issue。** 布局、字体、颜色和动效本身就是这个主题的实质，不是装饰。没有被认可方向的改版 PR 会被拒绝而不是合并。
- **先搜一下有没有重复的 issue / PR。** 重复比省事更费时间。
- **优先做成配置。** 如果一项改动可以变成配置项而不是代码，那它就应该是配置项。

## 本地开发

Node 20+（推荐 22）。不需要任何全局工具，所有命令都走 npm scripts。

```bash
git clone https://github.com/respectevery01/notan.git
cd notan
npm install
npm run dev          # http://localhost:8103
```

想用真实域名而不是占位域名 `example.com` 构建：

```bash
SITE_URL="https://your-domain.test" npm run build
```

## PR 必须满足

开 PR 之前跑这两条：

```bash
npm run build                    # TypeScript 检查 + 生产构建
SITE_URL=https://your.domain npm run check:prod-artifacts   # sitemap / robots / canonical / og:url
```

两条都要通过。目前还没有 ESLint / Prettier，请照着周围代码的风格写。

另外请在浏览器里把改过的页面按 390px 和 1280px 各看一遍、亮暗两种主题都看，交互控件请用键盘 Tab 走一遍。

## 约定

**配置优先。** 站点主人可能想改的东西，都应该写进 `site.config.yaml`（运行时覆盖项在 `content/*.json`），并给出合理默认值。组件只读配置，不要硬编码站名、导航文案、颜色、统计 ID 或友链。

**内容放在 `content/`。** 博客在 `content/blog/*.mdx`，笔记在 `content/notes/*.mdx`，絮语在 `content/bits.json`。新页面沿用同一套模式，不要把文案硬编码在组件里。

**界面文字用简体中文；纯图标控件要带 `aria-label` + `title`。** 用户可见界面不放 emoji。图标统一用 `lucide-react`，没有对应图标时再考虑手写内联 SVG。

**字体和图标不依赖第三方运行时。** 字体自托管在 `public/fonts/`。仅有的运行时外部请求是功能本身需要的：地图样式与瓦片（CARTO）、天气（Open-Meteo）、GitHub 贡献（公开接口镜像）和地理编码。不要引入 CDN 或统计脚本。

**用 token，不写魔法值。** 颜色、间距、缓动都来自 `app/globals.css` 顶部的变量（`--ink`、`--subtle`、`--faint`、`--chip`、`--line`、`--bg`、`--serif`、`--ease-out`、`--ease-snappy`、`--ease-spring` …）。新样式走 token，新 token 必须同时给暗色模式的值。

**用间距分隔，不用分隔线。** 区块之间用留白区隔，不要拿边框或水平线当分隔。这是主题的长期规则。

**无障碍是设计的一部分。** 可见的 focus 状态、键盘可操作的菜单与对话框、尊重 `prefers-reduced-motion`、两种主题下文字都满足对比度。改了组件就顺手 Tab 一遍。

**不提交任何机密。** 不要 `.env`、token、API key 或本地主机名。`/admin` 控制台按设计只对本地开放（开发时可用 `ADMIN_ENABLED=1`），它的写入接口依赖本地文件系统。

**文档同步更新。** 改了面向用户的配置项或命令，就在同一个 PR 里同时更新 `README.md` 和 `README.zh.md`。加了依赖或部署目标，在 PR 描述里说清楚为什么。

**新增依赖要有理由。** 技术栈刻意保持精简：Next.js App Router、React、MDX（`@mdx-js/mdx` + remark/rehype 插件）、`yaml`、`lucide-react`、`maplibre-gl`。新库要能解决现有库解决不了的问题。

## 提交与 PR 风格

- 简短祈使句标题（`map: pick up runtime place changes without rebuild`），可选 scope 前缀。
- 尽量一个 commit / 一个 PR 只做一件事。
- 写清楚你验证了什么（哪些页面、哪些宽度、亮色还是暗色）。

## 评审

评审主要看三件事：是否守住承诺（配置驱动、排版优先、不乱加客户端代码）、中英文档是否都更新了、生产构建是否通过。

## 贡献的许可

Notan 使用 [MIT](./LICENSE)。提交 pull request 即表示同意你的贡献以相同条款授权。没有 CLA，也不需要转让版权。
