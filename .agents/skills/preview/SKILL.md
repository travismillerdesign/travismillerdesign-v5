---
name: preview
description: >-
  Build the production site, serve _site locally, and capture screenshots of the
  home page and every page in _src/work/ at 390px and 1440px widths for review.
  Use when the user asks to preview the site or invokes /preview.
---

# Preview

Build the production bundle in `_site/`, serve it locally, and screenshot every page at mobile (`390px`) and desktop (`1440px`) widths so the user can review them.

## Steps

1. **Build the production site**
   Run `npm run build` and confirm it exits `0`. If the build fails, stop and report the error.

2. **Collect target routes**
   - Home page: `/`
   - Every `.html` file in `_src/work/` (for example `_src/work/apple.html` -> `/work/apple/`). List `_src/work/*.html` dynamically so any newly added case studies are included.

3. **Serve `_site` locally**
   Start a static file server serving `_site` as a background daemon task on a free local port (for example `4173`):
   ```bash
   python3 -m http.server 4173 --directory _site
   ```

4. **Capture screenshots at 390px and 1440px**
   Use the `browser` subagent to visit `http://localhost:4173<route>` for the home page and every `/work/<slug>/` route:
   - Resize the viewport to **390px** width, wait for the page and visible media/fonts to load, and capture a screenshot.
   - Resize the viewport to **1440px** width, wait for the page and visible media/fonts to load, and capture a screenshot.

5. **Clean up and present for review**
   - Stop the background static server task once all screenshots are captured.
   - Present the screenshots clearly (grouped by page with `390px` and `1440px` views) so the user can review the layout.
