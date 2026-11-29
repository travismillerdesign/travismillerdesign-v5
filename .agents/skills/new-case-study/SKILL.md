---
name: new-case-study
description: >-
  Scaffold a new portfolio case study by asking for slug, title, and description,
  running npm run new:case-study, registering the card in _src/_data/projects.js,
  and guiding the user through adding image and video assets. Use when adding a
  case study or invoking /new-case-study.
---

# New Case Study

Scaffold a new case study page, register its project card in `_src/_data/projects.js`, and walk the user through adding media assets.

## Steps

1. **Gather project details**
   Ask the user for:
   - **Slug**: lowercase letters, numbers, and hyphens only (e.g., `meta`, `nike-brand`) — maps to `/work/<slug>` and `_src/assets/<slug>/`.
   - **Title**: display title for the case study (e.g., `Meta Design`).
   - **Description**: short one-sentence summary.
   - **Card placement & theme** (optional, or confirm defaults): whether it belongs in `'caseStudy'` (large card with stats on home) or `'collection'` (small card on home), and which `.theme-<theme>` from `_src/styles/settings/color.scss` to use (or whether to add a new `.theme-<slug>`).

2. **Scaffold the page and asset directory**
   Run:
   ```bash
   npm run new:case-study <slug> "<Title>" "<Description>"
   ```
   This creates `_src/work/<slug>.html` and `_src/assets/<slug>/` (with a starter `README.md`).

3. **Add the card entry to `_src/_data/projects.js`**
   Read the header comment at the top of `_src/_data/projects.js` first so the new entry matches the exact schema and conventions:
   - `slug`: `'<slug>'`
   - `group`: `'caseStudy'` or `'collection'`
   - `theme`: suffix matching `.theme-<theme>` in `_src/styles/settings/color.scss` (add a new `.theme-<theme>` rule there if needed)
   - `image`: path passed to `responsiveImage`, e.g., `'/assets/<slug>/hero-image.jpg'`
   - `home`: `{ alt, title, description, stats }` (`stats` for `caseStudy` entries)
   - `worklist`: `{ alt, title, description }`

   Insert the object in `_src/_data/projects.js` in the desired display order (order in the array controls both the home page and the "Selected work" list). Keep `{% set excludePage = '<slug>' %}` in `_src/work/<slug>.html` before `{% include 'worklist.html' %}`.

4. **Walk the user through adding assets**
   Explain clearly what to add and how the repo processes each asset type:
   - **Folder**: Put all media in `_src/assets/<slug>/` (the scaffolded page references `hero-image.jpg` and `image-1.jpg` as placeholders).
   - **Images (`.jpg`, `.png`, `.gif`)**: JPG and PNG files are automatically converted to WebP (plus `-1300w` mobile variants when wider than 1300px) during `npm run build`. GIFs are copied as-is.
   - **Videos (`.mp4`)**: Put `.mp4` files in `_src/assets/<slug>/`, then run `npm run preprocess:videos` locally (requires FFmpeg) to generate `.webm` and `.webp` poster files alongside each MP4. Commit all three (`.mp4`, `.webm`, `.webp`) because Vercel does not have FFmpeg.
   - **Shortcodes in `_src/work/<slug>.html`**: Always use `{% responsiveImage "/assets/<slug>/...", "Alt text", "optional-class" %}` and `{% lazyVideo "/assets/<slug>/...", "Aria label", "optional-class" %}` — never raw `<img>` or `<video>` tags.
   - **Next checks**: Run `npm run validate:assets` to verify asset files, `npm run serve` (or `/preview`) to review, and `npm test` + `npm run lint` + `npm run build` before shipping.
