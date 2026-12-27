# Contributing to Notan

[English](CONTRIBUTING.md) · [简体中文](CONTRIBUTING.zh.md)

Thanks for taking the time to help. Notan is a small, opinionated theme with a narrow promise: a typography-first Next.js personal site that a writer can run by editing one YAML file and Markdown. Most of the rules below come from that promise — they are not bureaucracy.

## Ways to help

- **Report a bug.** Open an issue with the page URL, what you expected, and what happened. A screenshot of the console or the broken layout saves a round trip.
- **Request a feature.** Say what you are trying to publish and why the current setup gets in the way. If the answer is "one more config key", say which file it would live in.
- **Improve the docs.** Confusing docs are bugs. README exists in two languages (`README.md`, `README.zh.md`) — stale or missing translations are always welcome.
- **Send a pull request.** Keep it focused: one concern per PR.

## Before you start

- **Open an issue first for anything visual.** Layout, typography, colour and motion are the substance here, not decoration. A PR that redesigns a page without an agreed direction will be declined, not merged.
- **Check for an existing issue or PR.** Duplicates cost more time than they save.
- **Config first.** If a change could be a config key instead of code, it should be a config key.

## Setup

Node 20+ (22 recommended). No global tooling is needed — every command goes through the npm scripts.

```bash
git clone https://github.com/respectevery01/notan.git
cd notan
npm install
npm run dev          # http://localhost:8103
```

To build against a real origin instead of the placeholder `example.com`:

```bash
SITE_URL="https://your-domain.test" npm run build
```

## Requirements for a pull request

Run these before opening the PR:

```bash
npm run build                    # TypeScript check + production build
SITE_URL=https://your.domain npm run check:prod-artifacts   # sitemap / robots / canonical / og:url
```

Both must pass. There is no ESLint/Prettier step yet — match the surrounding code.

Also check the page you touched in a browser at 390px and 1280px, in both light and dark mode, and tab through any interactive control you changed.

## House rules

**Configuration first.** Anything a site owner might want to change belongs in `site.config.yaml` (or `content/*.json` for the runtime overrides), with a sensible default. Components read config; they do not hardcode site names, nav labels, colours, analytics IDs, or friend links.

**Content lives in `content/`.** Blog posts in `content/blog/*.mdx`, notes in `content/notes/*.mdx`, bits in `content/bits.json`. New pages should follow the same pattern rather than hardcoding copy in components.

**UI copy is Simplified Chinese, and icon-only controls get an `aria-label` + `title`.** No emoji in user-visible UI. Icons come from `lucide-react`; do not hand-write new inline SVGs unless there is no lucide equivalent.

**No third-party runtime dependencies for fonts or icons.** Fonts are self-hosted in `public/fonts/`. The only runtime requests are the ones the features exist for: map tiles and style JSON (CARTO), weather (Open-Meteo), GitHub contributions (public API mirror), and geocoding. Do not add a CDN or a tracking script.

**Design tokens, not magic values.** Colours, spacing and easing come from the variables at the top of `app/globals.css` (`--ink`, `--subtle`, `--faint`, `--chip`, `--line`, `--bg`, `--serif`, `--ease-out`, `--ease-snappy`, `--ease-spring` …). New styles go through tokens, and every new token needs a dark-mode value.

**Spacing, not divider lines.** Sections are separated by whitespace; do not add borders or horizontal rules as dividers. This is a standing rule of the theme.

**Accessibility is part of the design.** Visible focus states, keyboard-operable menus and dialogs, `prefers-reduced-motion` respected, and text that meets contrast in both themes. If you change a component, tab through it.

**Never commit secrets.** No `.env`, tokens, API keys, or local host names. The `/admin` console is local-only by design (`ADMIN_ENABLED=1` opens it for development) and its write APIs depend on the local filesystem.

**Docs travel together.** If you change a user-facing option or a command, update `README.md` and `README.zh.md` in the same PR. If you add a dependency or a deploy target, say why in the PR description.

**Keep dependency changes justified.** The stack is deliberately thin: Next.js App Router, React, MDX (`@mdx-js/mdx` + remark/rehype plugins), `yaml`, `lucide-react`, `maplibre-gl`. A new library needs a reason that cannot be satisfied by the existing ones.

## Commit and PR style

- Short imperative subject (`map: pick up runtime place changes without rebuild`), optional scope prefix.
- One concern per commit / PR where practical.
- Describe what you verified (which pages, which widths, light/dark).

## Review

Expect a review focused on three questions: does it fit the promise (config-driven, typography-first, no unnecessary client code), is it documented in both languages, and does the production build pass.

## Licensing of contributions

Notan is [MIT](./LICENSE). By opening a pull request you agree that your contribution is licensed under the same terms. There is no CLA and no copyright assignment.
