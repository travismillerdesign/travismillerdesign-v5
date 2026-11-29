# Quick Start Guide - Making Updates

**Welcome back!** This guide will get you up and running quickly to make updates to your portfolio.

---

## 🚀 First Time Setup (After Years Away)

```bash
# 1. Navigate to project
cd travismillerdesign-v5

# 2. Install dependencies (in case versions changed)
npm install

# 3. Start development server
npm run serve

# 4. Open in browser
# → http://localhost:8080
```

**That's it!** The site should now be running locally with live reload.

---

## 🛠️ Development Tools & Commands

**Quick reference for all available npm scripts:**

### Core Commands
```bash
npm run serve          # Start dev server (fast, no optimization)
npm run build          # Production build (with optimization)
npm test               # Run all tests
```

### Development Tools
```bash
npm run new:case-study # Generate new project template
                       # Usage: npm run new:case-study <slug> "<Title>" "<Description>"
                       # Example: npm run new:case-study meta "Meta Design" "Work at Meta"

npm run todos          # Scan codebase for TODO comments
                       # Lists all TODOs by file and line number

npm run lint           # Check JavaScript code quality
npm run lint:fix       # Auto-fix linting issues
```

### Asset Optimization
```bash
npm run preprocess:videos # Generate WebM + posters in _src/assets (run when videos change, then commit)
npm run optimize:images  # Convert images to WebP (runs automatically in build)
npm run optimize:videos  # Generate video posters (runs automatically in build)
npm run validate:assets  # Check assets for errors before build
```

### Advanced Development
```bash
npm run serve:full      # Alias of `serve`
npm run serve:verbose   # Dev server with detailed logging
```

**Pre-commit testing** is enabled automatically by `npm install`. If it isn't running, use `bash setup-hooks.sh`.

**Note:** See [DECISIONS.md](DECISIONS.md) for explanations of architectural choices.

---

## 📝 Common Update Tasks

### ✅ Adding a New Project/Case Study

**Quick Method (Recommended):**

```bash
# Generate template with one command
npm run new:case-study my-project "My Project Name" "Short description of the project"
```

This automatically creates:
- `_src/work/my-project.html` with proper structure
- `_src/assets/my-project/` folder for images/videos
- A placeholder README in the assets folder

**Manual Method (Alternative):**

1. **Copy an existing case study as a template:**
   ```bash
   cp _src/work/leia.html _src/work/my-new-project.html
   ```

2. **Edit the front matter (top of file):**
   ```yaml
   ---
   layout: base.html
   title: "My New Project - Travis Miller"
   description: "Brief description of the project for SEO"
   ---
   ```

3. **Create assets folder:**
   ```bash
   mkdir -p _src/assets/my-new-project
   ```

**Next Steps (Both Methods):**

1. Add images to `_src/assets/my-new-project/`
2. Edit the HTML file to customize content
3. Add the project card to `_src/_data/projects.js` (shows on the homepage and in the case-study "Selected work" list)
4. Run `npm run serve` to preview

### ✅ Adding Images to a Project

**Steps:**

1. **Add source images:**
   ```bash
   # Create project folder in assets
   mkdir -p _src/assets/my-project

   # Copy your JPG/PNG images
   cp ~/Desktop/my-image.jpg _src/assets/my-project/
   ```

2. **Use in your HTML:**
   ```html
   {% responsiveImage "/assets/my-project/my-image.jpg", "Description of image", "optional-css-class" %}
   ```

3. **Build will auto-optimize:**
   - Converts to WebP (~30% smaller)
   - Creates a 1300px version served to phones (full 3x sharpness there)
   - Generates a `<picture>` element with WebP + original fallback

**Supported formats:** `.jpg`, `.png`, `.gif` (GIFs are copied as-is)

### ✅ Adding Videos to a Project

**Steps:**

1. **Add source video (MP4):**
   ```bash
   # Copy your MP4 video
   cp ~/Desktop/my-video.mp4 _src/assets/my-project/
   ```

2. **Use in your HTML:**
   ```html
   {% lazyVideo "/assets/my-project/my-video.mp4", "Description of video", "optional-css-class" %}
   ```

3. **Generate the WebM version locally and commit it:**
   ```bash
   npm run preprocess:videos   # requires FFmpeg (brew install ffmpeg)
   git add _src/assets/my-project/
   ```
   This creates a `.webm` and a `.webp` poster next to the MP4. Vercel can't run FFmpeg, so these
   must be committed.
   Videos lazy load and only play when visible. Details: [VIDEO_WORKFLOW.md](VIDEO_WORKFLOW.md).

### ✅ Updating Existing Project Content

**Steps:**

1. **Find the file:**
   ```bash
   # All case studies are in _src/work/
   ls _src/work/
   ```

2. **Edit the HTML:**
   ```bash
   # Open in your editor
   code _src/work/apple.html
   ```

3. **Save and check:**
   - Changes auto-reload in browser (if `npm run serve` is running)
   - No need to restart the server

### ✅ Updating the Project Lists

**File:** `_src/_data/projects.js`

One entry per project. It drives both the homepage cards and the "Selected work" list at the
bottom of each case study. Each entry has separate `home` and `worklist` copy, since the two
places use different descriptions. Reorder entries to reorder the cards.

**Edit and save** - changes will auto-reload.

---

## 🎨 Styling Updates

### CSS Changes

1. **Find the right Sass file:**
   ```
   _src/styles/
   ├── settings/        # Colors, fonts, spacing, breakpoints
   ├── core/            # Base HTML elements (h1, p, a, etc.)
   └── components/      # UI components (cards, headers, etc.)
   ```

2. **Common files to edit:**
   - Colors: `_src/styles/settings/color.scss`
   - Typography: `_src/styles/settings/fonts.scss`
   - Spacing: `_src/styles/settings/layout.scss`
   - Components: `_src/styles/components/[component-name].scss`

3. **Changes auto-compile:**
   - Sass watcher compiles automatically
   - Browser auto-reloads with new styles

### Custom CSS for a Project

Add directly in the HTML file:
```html
<style>
  .my-custom-class {
    /* Your custom styles */
  }
</style>
```

---

## 🚢 Deploying Changes

### To Production (Vercel)

**Method 1: Via Branch & Pull Request (Recommended)**
```bash
# 1. Create a branch off main
git checkout -b my-update

# 2. Stage and commit your changes
git add .
git commit -m "Add new project: My Project Name"

# 3. Push the branch and open a draft PR (or run /ship in Antigravity)
git push -u origin my-update
gh pr create --draft --base main

# 4. Review the Vercel preview link posted on the PR, then merge to main (or run /deploy)
# Vercel auto-deploys from main
# ✅ Live in ~2 minutes
```

**Method 2: Via Vercel Dashboard**
- Go to https://vercel.com/dashboard
- Click your project
- Click "Deployments" tab
- Latest push will be deploying automatically

### Testing Before Deploy

```bash
# Build production version locally
npm run build

# Check _site/ folder output
ls _site/
```

---

## 🗂️ File Organization Checklist

When adding a new project, create this structure:

```
_src/
├── work/
│   └── my-project.html          ← Case study page
├── assets/
│   └── my-project/              ← Project assets folder
│       ├── hero.jpg             ← Hero image
│       ├── screenshot-1.jpg     ← Screenshots
│       ├── screenshot-2.jpg
│       └── demo-video.mp4       ← Demo video (optional)
```

---

## 💡 Tips & Shortcuts

### 1. **Reuse Existing Patterns**
   - Copy structure from `_src/work/leia.html` for new case studies
   - Copy card structure from `_src/index.html` for new work items
   - Keep consistent section types (hero, overview, content blocks)

### 2. **Image Guidelines**
   - Use JPG for photos
   - Use PNG for graphics with transparency
   - Recommended size: 2400px width max
   - Let the build optimize - don't pre-optimize

### 3. **Video Guidelines**
   - Use MP4 (H.264)
   - Recommended: 1920x1080 or 1280x720
   - Keep under 50MB if possible
   - Run `npm run preprocess:videos` to create the WebM, then commit it

### 4. **Keyboard Shortcuts (While Editing)**
   - `Ctrl+C` in terminal to stop dev server
   - `npm run serve` to restart
   - Browser refresh if hot reload breaks

### 5. **Quick Checks**
   - Check responsive: Resize browser window
   - Check mobile: Use browser DevTools (F12 → Mobile view)
   - Check performance: Open DevTools Network tab

---

## 🐛 Common Issues & Fixes

### Issue: "Port 8080 already in use"
```bash
# Kill the process using port 8080
pkill -f "eleventy"

# Or use a different port (edit `port` in setServerOptions in .eleventy.js)
# Then restart: npm run serve
```

### Issue: "Images not showing"
- Check path starts with `/assets/` not `assets/`
- Check file exists in `_src/assets/`
- Check file extension is correct (case-sensitive on some systems)

### Issue: "Sass not compiling"
```bash
# Restart the Sass compiler
# Stop server (Ctrl+C)
npm run serve
```

### Issue: "Changes not showing in browser"
- Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
- Clear browser cache
- Check console for errors (F12)

### Issue: "Build fails with image optimization error"
```bash
# Check image files aren't corrupted
# Try optimizing manually first
npm run optimize:images

# Check error message
# Common: unsupported image format
```

---

## 📋 Pre-Deploy Checklist

Before pushing to production:

- [ ] Test locally (`npm run serve`)
- [ ] Check all new images load
- [ ] Check all new videos play
- [ ] Test responsive design (mobile, tablet, desktop)
- [ ] Check for console errors (F12 in browser)
- [ ] Review text for typos
- [ ] Test keyboard navigation (arrow keys)
- [ ] Run production build (`npm run build`)
- [ ] Check `_site/` folder has all assets

---

## 🧹 Cleaning Up Old AI-Agent Branches

AI coding agents (Claude Code, etc.) push work to branches like `claude/<description>`. Once their
PRs are merged or abandoned, delete them:

```bash
git fetch --prune origin
git branch -r | grep 'origin/claude/'                     # review the list first
git branch -r | grep 'origin/claude/' | sed 's|origin/||' | xargs -n1 git push origin --delete
```

---

## 🔗 Quick Reference

### Essential Commands
```bash
npm run serve          # Development mode (fast)
npm run build          # Production build
npm run serve:verbose  # Debug mode (shows details)
```

### Key Files
```
_src/index.html                   # Homepage
_src/_data/projects.js            # Project cards (homepage + case study pages)
_src/work/[project].html          # Individual case studies
_src/_includes/base.html          # Site-wide template
_src/styles/project.scss          # Main CSS entry point
```

### Asset Paths (in HTML)
```html
{% responsiveImage "/assets/folder/image.jpg", "Alt text" %}
{% lazyVideo "/assets/folder/video.mp4", "Video description" %}
```

### Front Matter Template
```yaml
---
layout: base.html
title: "Project Name - Travis Miller"
description: "SEO description of the project"
---
```

---

## 🎯 Your Most Common Workflow

**Adding a new project:**

1. `cd travismillerdesign-v5`
2. `npm run serve`
3. Copy `_src/work/leia.html` → `_src/work/new-project.html`
4. Create `_src/assets/new-project/` folder
5. Add images/videos to assets folder
6. Edit `new-project.html` with your content
7. Add the project card to `_src/_data/projects.js`
8. Check in browser (auto-reloads)
9. `git checkout -b my-new-project`
10. `git add .`
11. `git commit -m "Add new project"`
12. `git push -u origin my-new-project` and open a draft PR (or run `/ship`)
13. Review the Vercel preview link, then merge to `main` (`/deploy`)
14. ✅ Live on Vercel in ~2 minutes

---

**Need more details?** Check the [README](../README.md) and the other guides in `docs/`.

**Questions?** Check the inline comments in the code files - they explain how everything works.
