# travismillerdesign-v5

Portfolio website (v5) for Travis Miller, product / design systems designer — case studies for
Apple, Google Beam, Leia, plus branding, motion, and design + code explorations.

**Live:** https://travismillerdesign.com

A static site built with Eleventy, with optimized images and videos, scroll animations, and page
transitions. No frontend framework, no bundler.

---

## Quick start

Requires Node.js 18+ and npm. FFmpeg is only needed if you add or change videos.

```bash
git clone https://github.com/travismillerdesign/travismillerdesign-v5.git
cd travismillerdesign-v5
npm install           # also enables the pre-commit hook (runs npm test before each commit)
npm run serve         # http://localhost:8080 (also reachable from your phone on the same network)
```

| Command | What it does |
|---|---|
| `npm run serve` | Compile Sass, then watch Sass + Eleventy with live reload |
| `npm run build` | Full production build → `_site/` |
| `npm test` | Run all test suites |
| `npm run lint` / `lint:fix` | ESLint |
| `npm run new:case-study <slug> "<Title>" "<Desc>"` | Scaffold a case study page + asset folder |
| `npm run preprocess:videos` | Generate WebM + poster files next to source MP4s (commit the output) |
| `npm run validate:assets` | Sanity-check `_src/assets/` |
| `npm run todos` | List TODO comments |

---

## Stack

- **Eleventy v3** with Nunjucks templates (`.html` files)
- **Sass** (ITCSS: settings → utilities → core → components) + **PostCSS** (autoprefixer, cssnano,
  custom `dvh`/`svh`/`lvh` fallback plugin)
- **Vanilla JS** loaded as plain `<script>` tags — no runtime dependencies
- **@11ty/eleventy-img** for image optimization, **fluent-ffmpeg** for video
- **Vercel** hosting — pushes to `main` deploy automatically (~2 min)

## Layout

```
_src/
├── _data/         projects.js — project cards shared by the home page and case studies
├── _includes/     base.html layout, nav, footer, worklist, shortcodes.js
├── work/          Case study pages
├── assets/        Images & videos by project (favicon/ is copied to the site root)
├── fonts/         PP Mori
├── scripts/       Browser JS (page transitions, lazy video, scroll/image animations, keyboard nav)
├── styles/        Sass — entry point project.scss
└── index.html     Home page
_site/             Build output (gitignored)
lib/, tests/       Build-script helpers and their tests
docs/              Guides and decision log
```

## Build pipeline

`npm run build` runs, in order: production Sass compile → asset validation → Eleventy (with HTML
minification) → JS minification → image optimization (WebP + `-1300w` phone variants) → video optimization.

Vercel has no FFmpeg, so WebM videos and their WebP posters are generated locally with `npm run preprocess:videos` and
committed. See [docs/VIDEO_WORKFLOW.md](docs/VIDEO_WORKFLOW.md).

## Shortcodes

Use these for all project media instead of raw `<img>` / `<video>`:

```njk
{% responsiveImage "/assets/apple/hero.jpg", "Alt text", "optional-class" %}
{% lazyVideo "/assets/motion/clip.mp4", "Aria label", "optional-class" %}
```

`responsiveImage` → `<picture>` with WebP + original fallback. Phones (≤433px) get a 1300px
version, everything else the original, so images are retina-sharp whenever the original has the
pixels, never upscaled, and layout is identical either way (GIFs → plain `<img>`).
`lazyVideo` → `<video>` with WebM + MP4 sources loaded on scroll via `video-lazy-loading.js`;
defaults to autoplay / loop / muted / playsinline. Override with an object as the 4th argument,
e.g. `{ controls: true, autoplay: false }`.

---

## Documentation

| File | For |
|---|---|
| [docs/QUICKSTART.md](docs/QUICKSTART.md) | Step-by-step for common updates (new project, images, videos, deploy) |
| [docs/VIDEO_WORKFLOW.md](docs/VIDEO_WORKFLOW.md) | Adding / re-encoding videos |
| [docs/TESTING.md](docs/TESTING.md) | Test suites and asset validation |
| [docs/IMAGE_REEXPORT.md](docs/IMAGE_REEXPORT.md) | Target sizes for re-exporting images at 2× (retina) |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Why things are built the way they are |
| [AGENTS.md](AGENTS.md) | Instructions for AI coding agents (Claude, Gemini/Antigravity, Codex, Cursor) |

`CLAUDE.md` and `GEMINI.md` are thin pointers to `AGENTS.md` so each tool finds it automatically.

---

## Author

**Travis Miller** — https://travismillerdesign.com ·
[LinkedIn](https://www.linkedin.com/in/travismillerdesign/)

License: ISC
