# Testing & Validation

Tests are plain Node.js scripts (no test framework) in `tests/`. They run on every commit via the
pre-commit hook, which `npm install` enables automatically (fallback: `bash setup-hooks.sh`).

## Running tests

```bash
npm test                 # All suites (tests/run-all-tests.js)
npm run test:validator   # lib/asset-validator.js
npm run test:shortcodes  # _src/_includes/shortcodes.js
npm run test:postcss     # dvh/svh/lvh fallback plugin in postcss.config.js
npm run test:reporter    # lib/build-reporter.js
npm run check:layout     # Headless Chrome layout diff vs main (tests/layout-check.js)
npm run lint             # ESLint (separate from npm test)
```

Set `VERBOSE=1` on build scripts (e.g. `VERBOSE=1 npm run build`) for stack traces on errors.

## Suites

| Suite | File | Covers |
|---|---|---|
| Asset Validator | `tests/asset-validator.test.js` | File existence, size formatting, image/video extension + empty/oversize checks, recursive discovery |
| Shortcodes | `tests/shortcodes.test.js` | `responsiveImage` and `lazyVideo` output: mobile/desktop sources, MIME types, GIF handling, path normalization, defaults/overrides, missing alt/aria warnings |
| PostCSS dvh | `tests/postcss-dvh.test.js` | `vh`/`vw` fallback is inserted before each modern viewport unit declaration |
| Build Reporter | `tests/build-reporter.test.js` | Progress tracker and summary output used by the build scripts |
| Layout Check | `tests/layout-check.js` | Compares built page heights and `<img>` positions/sizes against `main` in headless Chrome (`npm run check:layout`) |

## Asset validation

`npm run validate:assets` (`validate-assets.js`) runs automatically before every build via
`prebuild`. It checks:

- `_src/assets/` exists and is readable
- FFmpeg is installed — **warning only**; the build continues without it (as on Vercel)
- Every image (`.jpg .jpeg .png .webp .avif .gif`) and video (`.mp4 .webm .mov`) is non-empty
- Size warnings: images > 50 MB, videos > 100 MB, total assets > 500 MB

Errors exit with code 1 and stop the build. Warnings are printed but don't fail it.

## Adding a test

Each suite is a sequence of `try` blocks using Node's `assert`, counting passes/failures and
exiting non-zero on any failure. Copy an existing block in the relevant file:

```js
// Test N: Description
try {
    const result = someFunction();
    assert.strictEqual(result, expected, 'Error message');
    console.log('✓ Test N: Description');
    passed++;
} catch (err) {
    console.error('✗ Test N failed:', err.message);
    failed++;
}
```

To add a new suite, create `tests/<name>.test.js` and register it in the `tests` array in
`tests/run-all-tests.js` (and optionally add a `test:<name>` script in `package.json`).
