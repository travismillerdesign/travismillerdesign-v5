# AGENTS.md — travismillerdesign-v5

Instructions for AI coding agents (Gemini / Antigravity, Codex, Cursor, etc.) working in
this repo. This is the **single source of truth** for agent instructions — `GEMINI.md` just
points here. Edit this file, not `GEMINI.md`.

Human-facing docs: [`README.md`](README.md) (overview) and [`docs/`](docs/) (workflows, decisions).

---

## Project

Static portfolio site for Travis Miller (product / design systems designer). Case studies for Apple,
Google Beam, Leia, plus branding, motion, and design + code explorations.

- **Live:** https://travismillerdesign.com
- **Stack:** Eleventy v3 · Nunjucks · Sass (ITCSS) · PostCSS · vanilla JS (no runtime dependencies)
- **Hosting:** Vercel, auto-deploys from `main`
- **Node:** 18+ (Eleventy v3 requirement)

---

## Commands

```bash
npm install                 # Install dependencies
npm run serve               # Dev server at http://localhost:8080 (compiles Sass, then watches Sass + Eleventy)
npm run build               # Production build → _site/
npm test                    # All test suites (plain Node, no framework)
npm run lint                # ESLint
npm run validate:assets     # Check _src/assets before a build
npm run preprocess:videos   # MP4 → WebM + WebP poster in _src/assets (needs FFmpeg; commit output)
npm run new:case-study <slug> "<Title>" "<Description>"   # Scaffold a case study
npm run todos               # List TODO comments
```

`serve:full` is an alias of `serve`. `serve:verbose` is the same with verbose logging.

**Before finishing any change:** run `npm test` and `npm run lint`. If you touched templates,
styles, or build scripts, also run `npm run build` and confirm it exits 0.

---

## Directory map

```
_src/                    Eleventy input
├── _data/               projects.js — project cards for the home page + "Selected work" list
├── _includes/           base.html (layout), nav, footer, worklist, section-explorations, shortcodes.js
├── work/                Case study pages (one .html per project)
├── assets/<project>/    Images & videos, by project; favicon/ is copied to the site root
├── fonts/               PP Mori (WOFF/WOFF2)
├── scripts/             Browser JS — plain <script> tags in base.html, no bundler
├── styles/              Sass, ITCSS (settings → utilities → core → components); entry: project.scss
├── index.html           Home page
├── latest.html, 404.html, sitemap.njk, robots.txt
_site/                   Build output — gitignored, never edit
lib/                     Shared helpers for build scripts (asset-validator, build-reporter)
tests/                   Test suites + run-all-tests.js
hooks/pre-commit         Runs npm test; enabled automatically by `npm install` (install-hooks.js)
docs/                    Human docs: QUICKSTART, DECISIONS, TESTING, VIDEO_WORKFLOW
*.js (root)              Build/tooling scripts (optimize-*, preprocess-videos, validate-assets, minify-js, ...)
```

---

## Build pipeline

```
npm run build
├── prebuild:  compile:scss:production  → _site/styles/project.css (Sass + PostCSS + cssnano)
│              validate:assets
├── NODE_ENV=production eleventy        → _site/ (HTML minified by a transform in .eleventy.js)
├── minify:js                           → minifies _site/scripts/**/*.js (terser)
├── optimize:images                     → JPG/PNG → WebP (+ -1300w phone variants) in _site/assets
└── optimize:videos                     → posters + WebM in _site, skipping any already in _src
                                          (no-op with a warning if FFmpeg is missing, e.g. on Vercel)
```

- Sass compiles **directly to `_site/styles/`** — there is no CSS file in `_src/`.
- `.eleventy.js` passthrough-copies `_src/scripts`, `_src/fonts`, GIF/MP4/WebM/WebP assets, robots.txt,
  and favicons (to site root). JPG/PNG are handled by `optimize-images.js`, not passthrough.
- **FFmpeg is not available on Vercel.** WebM files and WebP posters must be generated locally with
  `npm run preprocess:videos` and committed. See `docs/VIDEO_WORKFLOW.md`.

---

## Conventions

### Formatting (`.editorconfig`, `.prettierrc`)
4-space indent · LF · single quotes in JS · semicolons · ES5 trailing commas · 100-char lines.
Some older files are inconsistent; match the surrounding file rather than reformatting whole files.

### JavaScript
- Vanilla JS only. No framework, no bundler, no `import`/`export` in `_src/scripts/` (loaded as
  classic scripts). Build scripts in the root are CommonJS (`require`).
- Use `IntersectionObserver` for scroll effects, not `scroll` listeners.
- Animate only `transform` / `opacity`. Respect `prefers-reduced-motion`.
- ESLint globals are listed explicitly in `eslint.config.js` — add new browser globals there.

### Sass
- `@use`, not `@import`. New partials go in the right ITCSS layer and are forwarded from that
  folder's `_index.scss` (or `project.scss`).
- Breakpoints: `@include breakpoint-up($bp_sm)` / `breakpoint-down($bp_lg)` (defined in
  `settings/layout.scss`; `$bp_sm` = 1080px, `$bp_lg` = 1440px).
- Spacing: `$unit-sm`, `$unit-md`, `$unit-lg`.

### Templates (Nunjucks in `.html`)
- Front matter: `layout: base.html`, `title`, `description`.
- **Always** use shortcodes for project media — never raw `<img>` / `<video>`:
  ```njk
  {% responsiveImage "/assets/apple/hero.jpg", "Alt text", "optional-class" %}
  {% lazyVideo "/assets/motion/clip.mp4", "Aria label", "optional-class" %}
  {% lazyVideo "/assets/motion/clip.mp4", "Aria label", "", { controls: true, autoplay: false } %}
  ```
  `lazyVideo` defaults to `autoplay loop muted playsinline`, no controls; the 4th arg is an
  **object** of overrides.
- `responsiveImage` outputs a `<picture>`: on phones (≤433px wide) it serves the `-1300w` file
  (only if the original is wider than 1300px), which is ≥3x there; everywhere else the original.
  Images get the most pixels the original has, never upscaled. `PHONE_WIDTH` is defined in both
  `optimize-images.js` and `shortcodes.js` — keep them in sync. GIFs output a plain
  `<img>`. Pass `{ cropped: true }` as a 4th argument to always serve the original.
- **Layout guard:** the 1300w file is declared with an x-density of 1300/originalWidth so its
  natural size equals the original's. Many flex rows here size items from their images' natural
  size. Do **not** switch to `w` descriptors + `sizes`, add `sizes="auto"`, or add `width`/`height`
  attributes — each of those changes page layout. Tests in `tests/shortcodes.test.js` guard this.

---

## Common tasks

**Add a case study**
1. `npm run new:case-study my-project "Project Title" "Short description"`
   → creates `_src/work/my-project.html` and `_src/assets/my-project/`
2. Add images (JPG/PNG/GIF) to the assets folder; add MP4s and run `npm run preprocess:videos`.
3. Add one entry to `_src/_data/projects.js`. It feeds both the home page cards
   (`_src/index.html`) and the "Selected work" list on every case study
   (`_src/_includes/worklist.html`). Order in the file = display order.
4. In the new page, keep `{% set excludePage = '<slug>' %}` before `{% include 'worklist.html' %}`
   so the page's own card is hidden.

**Change site-wide markup** → `_src/_includes/base.html` (head, meta, script tags), `nav.html`,
`footer.html`.

---

## Deploying

`main` auto-deploys to production on Vercel (`https://travismillerdesign.com`). Changes follow this
flow:

1. **Branch** — Work on a feature branch off `main` (never push changes straight to `main`).
2. **Draft PR (`/ship`)** — Run `npm test`, `npm run lint`, and `npm run build`, commit, push, and
   open a **draft PR** against `main`.
3. **Vercel preview** — Wait for the `vercel[bot]` preview link on the PR for review.
4. **Merge (`/deploy`)** — Only on the owner's explicit say-so, confirm checks pass, mark the PR
   ready, and merge to `main`.
5. **Production** — Merging to `main` triggers the production deploy (use `/deploy-status` and
   `/rollback` if the Vercel CLI is installed and linked).

**Agents must never merge a PR or roll back production without explicit approval from the owner.**

---

## Guardrails

- Never edit or commit `_site/`.
- Don't add a framework, bundler, or new runtime dependency without the owner's sign-off
  (see `docs/DECISIONS.md`).
- Don't change copy, design, or assets unless asked — this is a personal portfolio.
- Commit style: short, present tense (e.g. "Add motion case study assets").
- `main` deploys to production. Work on a branch and open a PR.
- Pre-commit hook runs `npm test`; don't bypass it with `--no-verify` unless asked.
