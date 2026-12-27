<p align="center">
  <img src="assets/readme/hero-devices.jpg" width="1200" alt="Notan home page shown on a laptop, tablet and phone" />
</p>

<p align="center">
  <img src="assets/readme/home-light.png" width="49%" alt="Notan home page in light mode" />
  <img src="assets/readme/home-dark.png" width="49%" alt="Notan home page in dark mode" />
</p>

<h1 align="center">Notan</h1>

<p align="center">
  <b>A typography-first theme for notes and a blog.</b><br />
  Notes, blog, bits, bookshelf, friends and search — Next.js App Router + MDX, driven by one YAML file.
</p>

<p align="center">
  <a href="https://notan.jask.dev">Live</a> ·
  <a href="#features">Features</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#configuration">Configuration</a> ·
  <a href="#content">Content</a> ·
  <a href="#local-admin">Admin</a> ·
  <a href="#commands">Commands</a> ·
  <a href="#project-structure">Structure</a> ·
  <a href="#deployment">Deployment</a> ·
  <a href="#roadmap">Roadmap</a> ·
  <a href="#contributing">Contributing</a> ·
  <a href="#license">License</a>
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

Notan is a typography-first personal site theme: chapter-style design notes, a blog archived by year, a short-notes stream called Bits, a bookshelf, a friends page, and its own set of design tokens — typesetting, motion, details. Warm paper, near-black ink, a single accent; fonts are self-hosted with no third-party CDN, there is no database, and everything you are likely to change lives in `site.config.yaml` plus a handful of Markdown files.

## Features

**Notes**

- Data-driven chapters: one `content/notes/<slug>.mdx` per chapter; chapters without a file show a clean empty state with an "ask for it" button instead of a half-finished page
- Sidebar chapter navigation; tick-mark TOC on the right that follows the article column; a floating capsule bar and chapter sheet on mobile
- Chapter hero: a WebGL sky — one 4-stop OKLCH palette per chapter, silk noise and gradient dissolve, with a streak of light when switching chapters
- Typography dock: presets, font, parameters, line-breaking and guide lines, with custom sliders and number-flow digits

**Blog**

- `/blog/` lists the current year; older posts move to `/blog/archived/` with an "archived" marker
- MDX body: Shiki code blocks (light/dark themes, language label, copy button, line numbers), tables, task lists, callouts (note / tip / warning), figure images and a two-up gallery, `<details>` folding, strikethrough, `<mark>` and footnotes
- Previous/next links, reference list, and a like row whose dislike button dodges the pointer
- Per-page `<title>`, description, canonical, Open Graph and Twitter metadata; `sitemap.xml`, `robots.txt`, `llms.txt`

**Bits**

- `/bits/` — a short-notes stream with year filters; `npm run new:bit -- "one line"` adds an entry with today's date and the next id

**Bookshelf**

- `/books/` grouped into Reading / Read / Want to read; a book marked `favorite: true` sits on top under "Favourite book" (yellow marker highlight)
- Books without a cover image get a typeset cover (chapter-palette spine + serif title); `npm run covers` fetches real covers from Open Library

**Home**

- Stats line (chapters / posts / bits / words / last update), "Recent", chapter map (number + chapter colour + written ✓ / pending ⋯)
- GitHub activity heatmap from public contributions (`/api/contributions/`, no token, 6h server cache)
- Reading / using shelf, journey
- Residence: maplibre-gl with a CARTO basemap, Chinese labels, light/dark styles; one-line current weather from Open-Meteo (icon + condition + temperature)
- Footer: copyright + RSS, optional ICP / public-security beian numbers with the official badge

**Look and interaction**

- Light and dark themes (`prefers-color-scheme` + localStorage) switched with a circular View Transition
- Glass header that docks into a capsule on scroll (plain bar on mobile), page-enter transition, custom scrollbar, sticky footer
- `/search/` (build-time index, no external service), `/friends/` (auto favicons, hover screenshot preview)

## Getting started

Requires **Node 20+** (22 recommended).

```bash
git clone <this repo> my-site
cd my-site
npm install
npm run dev        # http://localhost:8103

npm run build && npm start
```

Pass `SITE_URL` when building — it feeds canonical URLs, Open Graph, sitemap and RSS:

```bash
SITE_URL=https://your.domain npm run build
SITE_URL=https://your.domain npm run check:prod-artifacts
```

Without it the build uses a placeholder origin and warns. `npm run check:prod-artifacts` verifies sitemap / robots / article canonical and og:url.

## Configuration

Everything site-level is in `site.config.yaml`:

```yaml
theme:
  name: Notan
  description: 以排版为先的笔记与博客主题

site:
  title: Notan
  description: 记录对界面与设计的思考。
  since: 2026
  author: Notan
  langSwitch: false     # header language button (i18n not built yet; off by default)

nav:                    # header navigation
  - { text: 笔记, href: /notes/ }
  - { text: 博客, href: /blog/ }
  - { text: 絮语, href: /bits/ }
  - { text: 友链, href: /friends/ }
  - { text: 书架, href: /books/ }

footer:
  copyright: "© Notan since 2026"
  links:                # text / href / icon: rss|mail|link
    - { text: RSS, href: /rss.xml, icon: rss }
  meta:                 # second small line
    - { text: 隐私政策与服务条款, href: /legal/ }
  beian:                # optional; hidden when empty
    icp: { text: "", href: "" }    # href empty → https://beian.miit.gov.cn/
    mps: { text: "", href: "" }    # href empty → beian.gov.cn recordcode link from the digits

home:
  title: 设计笔记
  now: 正在整理 Notan 主题的文档与示例。
  bio: [把界面拆开，讲清楚每个决定。]
  journey:
    - { when: 2024 — 现在, title: 独立开发者, place: 设计系统 · 内容站 }
  about: [这是一份持续更新的设计笔记……]
  shelf:                # reading / using
    - { label: 在读, items: ["Robert Bringhurst《The Elements of Typographic Style》"] }
  links:                # social links next to the "start reading" pill
    - { text: GitHub, href: https://github.com/…, icon: github }
  place:                # residence + weather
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

| Key | What it does |
| :--- | :--- |
| `site.*` | Site name, description, start year, author byline, header language button |
| `nav` | Header navigation |
| `footer` | Copyright, links (with icons), second line, ICP / security beian |
| `home.*` | All home copy, shelf, social links, residence coordinates |
| `books` | Bookshelf entries (`status`: reading / read / want) |
| `friends` | Friend links |
| `toc` | Tick TOC spacing and right-edge margin |
| `analytics` | Umami / GA4 / Clarity — empty disables |

Rebuild after editing `site.config.yaml`. `GITHUB_USERNAME` (environment variable) picks the account shown in the GitHub activity heatmap — it defaults to `octocat`.

**Runtime overrides (no rebuild needed)** — save in `/admin` and the value is written to `content/*.json` and takes effect immediately:

- `content/place.json` — residence / weather (`/admin` can look up coordinates from a city name)
- `content/beian.json` — footer ICP / public-security beian numbers

## Content

### Blog posts `content/blog/*.mdx`

```mdx
---
title: 文章标题
date: 2026-12-20
category: 指南
excerpt: 列表页显示的一句话摘要。
---

正文从这里开始……
```

### Notes chapters `content/notes/*.mdx`

The slug maps to the chapter table in `lib/chapters.ts`; the writing format is the same as blog posts (Markdown + MDX, shared renderer). Delete the file and the chapter falls back to its empty state.

### Bits `content/bits.json`

```json
{ "id": "b-007", "date": "2026-12-27", "text": "一句短句。" }
```

Or `npm run new:bit -- "one observation"` to prepend one.

### Fonts

`public/fonts/` self-hosts GenRyuMin2 (serif body), LXGW WenKai GB and Zhuque Fangsong — no network required.

## Local admin

`/admin` is only reachable from local or LAN hosts (loopback, `192.168.*`, `10.*`, `172.16–31.*`; everything else gets a 404; set `ADMIN_ENABLED=1` to open it up):

| Tab | Reads / writes |
| :--- | :--- |
| Site config | `site.config.yaml` (rebuild to apply) |
| Posts | `content/blog/<slug>.mdx` (rebuild to apply) |
| Bits | `content/bits.json` (rebuild to apply) |
| Place (residence / weather) | `content/place.json` · instant |
| Beian (ICP / MPS) | `content/beian.json` · instant |

Saves write straight into the repository files, so `git diff` is your undo.

## Commands

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Dev server at `http://localhost:8103` |
| `npm run build` / `npm start` | Build / serve production on port 8103 |
| `npm run cf:build` / `npm run cf:deploy` | Build / deploy to Cloudflare Workers (OpenNext) |
| `npm run check:prod-artifacts` | Verify sitemap / robots / canonical / og:url |
| `npm run new:bit -- "…"` | Add a bit |
| `npm run favicons` | Fetch friend-site favicons into `public/friends/<host>.png` |
| `npm run covers` | Fetch bookshelf covers from Open Library into `public/books/<slug>.jpg` |

## Project structure

```text
notan/
├── site.config.yaml            # theme config (single source of truth)
├── app/
│   ├── page.tsx                # home
│   ├── notes/                  # notes index + /notes/[slug]/
│   ├── blog/                   # current year + /blog/[slug]/ + /blog/archived/
│   ├── bits/                   # short notes
│   ├── books/                  # bookshelf
│   ├── friends/                # friend links
│   ├── search/                 # search
│   ├── legal/                  # privacy & terms
│   ├── admin/                  # local console
│   ├── api/                    # admin/* · place · beian · geocode · weather · contributions
│   ├── rss.xml/ blog/rss.xml/ notes/rss.xml/ bits/rss.xml/
│   ├── sitemap.ts · robots.ts · manifest.ts
│   ├── not-found.tsx · favicon.ico · icon.png · apple-icon.png
│   └── globals.css             # all site styles (design tokens at the top)
├── components/                 # SiteHeader · SiteFooter · HeroSky · TypographyDock · TocTicks ·
│                               # CodePre · CalloutQuote · LikeRow · DislikeDodge · GithubActivity ·
│                               # LocationMap · Weather · BeianInfo · ThemeToggle …
├── lib/                        # siteConfig · place · beian · posts · noteDocs · mdx ·
│                               # remarkCallout · rehypeFigure · toc · search · searchIndex · seo · rss
├── content/
│   ├── blog/*.mdx
│   ├── notes/*.mdx
│   └── bits.json
├── public/                     # fonts, covers, favicons, book covers, llms.txt, map worker
├── scripts/                    # check-prod-artifacts · new-bit · fetch-favicons · fetch-book-covers
└── assets/readme/              # README images
```

### A note on the map

`public/maplibre-gl-worker.mjs` is the worker file copied from `node_modules/maplibre-gl/dist/`, pointed at with `setWorkerUrl`. CARTO's basemap styles prefer `name:en`; the style JSON is fetched and the field swapped for `name:zh-Hans` at load, so labels come out in Chinese.

## Deployment

<p align="center">
  <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Frespectevery01%2Fnotan"><img src="https://vercel.com/button" alt="Deploy with Vercel" height="32" /></a>
  <a href="https://deploy.workers.cloudflare.com/?url=https%3A%2F%2Fgithub.com%2Frespectevery01%2Fnotan"><img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare" height="32" /></a>
</p>

### Node (self-hosted)

```bash
SITE_URL=https://your.domain npm run build
npm start        # listens on 0.0.0.0:8103
```

Run it under systemd and put a reverse proxy in front. In this mode the `/admin` console is available (local / LAN only).

### Cloudflare Workers

The repository ships OpenNext (`@opennextjs/cloudflare`) config: `wrangler.jsonc` + `open-next.config.ts`.

```bash
npx wrangler login          # or set CLOUDFLARE_API_TOKEN
npm run cf:build            # opennextjs-cloudflare build
npm run cf:deploy           # opennextjs-cloudflare deploy
```

- The site is SSG and uses `staticAssetsIncrementalCache`, so prerendered pages are served from Workers Static Assets while the Worker only handles `/api/*`
- Change `vars.SITE_URL` in `wrangler.jsonc` and the `routes` custom domain to yours
- The Worker is named `notan` with no D1 / KV / R2 bindings — fully isolated from other projects
- `/admin` writes to the local filesystem, so it is unavailable on Workers (the host check already rejects non-local requests)
- `next.config.mjs` inlines the residence and beian settings into `process.env.NOTAN_BOOT` for environments without a filesystem

Live: https://notan.jask.dev

### Vercel

Import the repository into Vercel — it detects Next.js and builds with `npm run build`. Set `SITE_URL` in the project environment if you use a custom domain; without it the build falls back to `VERCEL_PROJECT_PRODUCTION_URL`. `/admin` stays disabled in production (host check) and the runtime `content/*.json` overrides are baked at build time, so edit `site.config.yaml` and redeploy instead.

## Roadmap

**Done**

- [x] Notes chapters: data-driven MDX, empty state, sidebar, tick TOC, WebGL hero sky, typography dock
- [x] Blog: current year + archive, Shiki code blocks, callouts, figures / gallery, footnotes, task lists
- [x] Bits, bookshelf (favourite book, real covers), friends (favicons, hover screenshot)
- [x] Build-time search index with keyboard navigation
- [x] Home: stats, chapter map, GitHub activity heatmap, residence map + weather
- [x] Light / dark theme with View Transition, page transition, glass dock header
- [x] Config-driven site plus runtime overrides for place and beian
- [x] Footer ICP / public-security beian support
- [x] SEO / GEO: metadata, canonical, OG / Twitter, sitemap, robots, llms.txt, RSS ×4
- [x] Favicon set (ico / png / apple-icon) and web manifest
- [x] Deployed to Cloudflare Workers via OpenNext on notan.jask.dev
- [x] Responsive down to 390px

**Todo**

- [ ] Accessibility pass: contrast of faint text, callout titles and code tokens; focus rings on search inputs; 44px touch targets; labelled task-list checkboxes; hero title contrast
- [ ] i18n: translations and a working language switch (`site.langSwitch` is wired but has no translations behind it)
- [ ] Admin authentication for non-local deployments
- [ ] Comments (giscus or self-hosted)
- [ ] Per-post OG images
- [ ] Search: Cmd / Ctrl + K shortcut and fuzzy matching
- [ ] Image lightbox for article images
- [ ] Pagination for `/blog/` and `/bits/`

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) first — setup, the pre-PR checks, and the house rules that keep the theme config-driven and typography-first. Short version: open an issue before redesigning anything visual, keep one concern per pull request, update both READMEs when docs change, and run `npm run build` before submitting.

## License

[MIT](./LICENSE)
