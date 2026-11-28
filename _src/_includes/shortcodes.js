// shortcodes.js
//
// Eleventy Template Shortcodes
//
// Custom functions that can be used in Nunjucks templates to generate HTML.
// These shortcodes simplify complex HTML generation and ensure consistency.
//
// Usage in templates:
//   {% responsiveImage "/assets/image.jpg", "Alt text", "className" %}
//   {% lazyVideo "/assets/video.mp4", "Video description", "className" %}
//
// These rely on files produced elsewhere:
//   - optimize-images.js generates the .webp image next to each JPG/PNG at build time
//   - preprocess-videos.js generates the .webm + .webp poster for each MP4 (committed to _src/assets)

const path = require('path');
const fs = require('fs');
const sizeOf = require('image-size');

// Cache of original image dimensions, keyed by path relative to _src/
const dimensionCache = new Map();

// Returns { width, height } of the original file in _src/, or null if it can't be read
function getImageDimensions(cleanSrc) {
    if (!dimensionCache.has(cleanSrc)) {
        let dims = null;
        try {
            const { width, height } = sizeOf(path.join('./_src', cleanSrc));
            if (width && height) dims = { width, height };
        } catch {
            // Missing or unreadable file: the existence check below already warns
        }
        dimensionCache.set(cleanSrc, dims);
    }
    return dimensionCache.get(cleanSrc);
}

// Track missing assets to avoid duplicate warnings
const missingAssets = new Set();

module.exports = function (eleventyConfig) {
    // ========================================
    // RESPONSIVE IMAGE SHORTCODE
    // ========================================
    // Generates <picture> elements with WebP + fallback format
    //
    // Parameters:
    //   src: Path to source image (e.g., "/assets/apple/image.jpg")
    //   alt: Alt text for accessibility
    //   className: Optional CSS class name
    //   options:   Optional object. { cropped: true } always serves the original file. Use it when
    //              object-fit: cover crops a wide image into a narrow/tall box — browsers pick
    //              srcset files by width only, so they'd otherwise choose the too-small 1080w file.
    //
    // Output:
    //   <picture>
    //     <source srcset="/assets/image-1080w.webp 1080w, /assets/image.webp 2400w"
    //             sizes="100vw" type="image/webp">
    //     <source srcset="/assets/image-1080w.jpg 1080w, /assets/image.jpg 2400w"
    //             sizes="100vw" type="image/jpeg">
    //     <img src="/assets/image.jpg" alt="..." loading="lazy" sizes="100vw" />
    //   </picture>
    //
    // Browser Behavior:
    //   - Picks the smallest candidate that covers displayed width × device pixel ratio, so
    //     retina screens get 2x+ pixels whenever the original is large enough
    //   - The original's width (read from _src/) is the largest candidate — never upscaled
    //   - Modern browsers use WebP (30% smaller); older browsers fall back to JPG/PNG
    //   - loading="lazy" defers loading until image approaches viewport
    //
    // Special Cases:
    //   - GIFs: Return plain <img> tag (GIFs don't optimize well)
    //   - PNGs: Preserve PNG format for transparency
    eleventyConfig.addShortcode('responsiveImage', function (src, alt, className = '', options = {}) {
        // Validate input parameters
        if (!src) {
            console.error('❌ Error: responsiveImage shortcode called with empty src');
            return `<!-- ERROR: responsiveImage called with empty src -->`;
        }

        if (!alt) {
            console.warn(`⚠️  Warning: responsiveImage missing alt text for image: ${src}`);
        }

        // Remove leading slash for path manipulation
        // Example: "/assets/image.jpg" → "assets/image.jpg"
        const cleanSrc = src.startsWith('/') ? src.substring(1) : src;

        // Extract file extension and base name
        // Example: "assets/image.jpg" → ext: ".jpg", name: "assets/image"
        const ext = path.extname(cleanSrc);
        const nameWithoutExt = cleanSrc.substring(0, cleanSrc.length - ext.length);

        // Validate file extension
        const validExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
        if (!validExtensions.includes(ext.toLowerCase())) {
            console.warn(`⚠️  Warning: Unexpected image extension "${ext}" for ${src}`);
        }

        // Warn (once per asset) if the file can't be found in _site/ or _src/.
        // Note: Eleventy runs before optimize-images.js, so _src/ is usually the hit.
        const sourceFilePath = path.join('./_site', cleanSrc);
        if (!missingAssets.has(src)) {
            // Only check and warn once per unique asset
            if (!fs.existsSync(sourceFilePath)) {
                // Also check in _src/ directory
                const srcFilePath = path.join('./_src', cleanSrc);
                if (!fs.existsSync(srcFilePath)) {
                    console.warn(`⚠️  Warning: Image file not found: ${src}`);
                    console.warn(`   Expected at: ${srcFilePath} or ${sourceFilePath}`);
                    missingAssets.add(src);
                }
            }
        }

        // GIFs: Don't optimize (animated GIFs don't compress well to WebP)
        // Return plain <img> tag with lazy loading
        if (ext.toLowerCase() === '.gif') {
            return `<img class="${className}" src="${src}" alt="${alt}" loading="lazy" />`;
        }

        // Determine output format based on source type
        // PNG → PNG (preserves transparency)
        // JPG → JPG (standard photo format)
        const outputExt = ext.toLowerCase() === '.png' ? '.png' : '.jpg';
        const mimeType = `image/${outputExt === '.png' ? 'png' : 'jpeg'}`;

        // Original pixel width (from the source file) lets the browser pick the right candidate
        const dims = getImageDimensions(cleanSrc);

        // srcset candidates: the 1080w file (only when the original is wider) + the original.
        // With width descriptors, the browser picks the smallest file that still covers
        // (displayed CSS width × device pixel ratio) — so retina screens get retina pixels
        // when the original has them, and nothing is ever upscaled beyond the original.
        const srcsetFor = (fileExt) => {
            const full = `/${nameWithoutExt}${fileExt}`;
            if (!dims) return full;
            const candidates = [];
            if (dims.width > 1080 && !options.cropped) candidates.push(`/${nameWithoutExt}-1080w${fileExt} 1080w`);
            candidates.push(`${full} ${dims.width}w`);
            return candidates.join(', ');
        };

        // sizes="100vw": the browser assumes the image may be as wide as the viewport, so it always
        // errs on the side of sharpness. Do NOT use sizes="auto" — browsers then lay the image out
        // at a 300x150 placeholder size (contain-intrinsic-size), which collapses any image whose
        // height comes from its aspect ratio and changes the page layout.
        const sizesAttr = dims ? ' sizes="100vw"' : '';
        const desktopImg = `/${nameWithoutExt}${outputExt}`;

        // Browser uses the first <source> whose type it supports (WebP first)
        return `<picture>
            <source srcset="${srcsetFor('.webp')}"${sizesAttr} type="image/webp">
            <source srcset="${srcsetFor(outputExt)}"${sizesAttr} type="${mimeType}">
            <img class="${className}" src="${desktopImg}" alt="${alt}" loading="lazy"${sizesAttr} />
        </picture>`;
    });

    // ========================================
    // LAZY VIDEO SHORTCODE
    // ========================================
    // Generates <video> elements with lazy loading and format fallbacks
    //
    // Parameters:
    //   src: Path to source MP4 video (e.g., "/assets/video.mp4")
    //   ariaLabel: Accessibility label describing the video
    //   className: Optional CSS class name
    //   attributes: Optional object overriding defaults, e.g. { controls: true, autoplay: false }
    //
    // Output:
    //   <video poster="image.webp" data-video-lazy autoplay loop muted playsinline>
    //     <source data-src="video.webm" type="video/webm">
    //     <source data-src="video.mp4" type="video/mp4">
    //   </video>
    //
    // Lazy Loading Behavior (via video-lazy-loading.js):
    //   1. Initial load: Shows poster image, video sources not loaded
    //   2. Approaching viewport: data-src promoted to src, video loads
    //   3. In viewport: Plays if autoplay enabled
    //   4. Out of viewport: Pauses to save resources
    //
    // Format Strategy:
    //   - WebM: Modern format, 30-50% smaller than MP4
    //   - MP4: Fallback for older browsers
    //   - Poster: WebP frame from the video (shows during load)
    //
    // Default Attributes:
    //   - autoplay: true (plays when visible)
    //   - loop: true (restarts when finished)
    //   - muted: true (required for autoplay in most browsers)
    //   - playsinline: true (plays inline on iOS, not fullscreen)
    //   - controls: false (no playback controls, background video)
    eleventyConfig.addShortcode('lazyVideo', function (src, ariaLabel = '', className = '', attributes = {}) {
        // Validate input parameters
        if (!src) {
            console.error('❌ Error: lazyVideo shortcode called with empty src');
            return `<!-- ERROR: lazyVideo called with empty src -->`;
        }

        if (!ariaLabel) {
            console.warn(`⚠️  Warning: lazyVideo missing aria-label for video: ${src}`);
        }

        // Remove leading slash for path manipulation
        // Example: "/assets/video.mp4" → "assets/video.mp4"
        const cleanSrc = src.startsWith('/') ? src.substring(1) : src;

        // Extract file extension and base name
        // Example: "assets/video.mp4" → ext: ".mp4", name: "assets/video"
        const ext = path.extname(cleanSrc);
        const nameWithoutExt = cleanSrc.substring(0, cleanSrc.length - ext.length);

        // Validate file extension
        const validExtensions = ['.mp4', '.webm', '.mov'];
        if (!validExtensions.includes(ext.toLowerCase())) {
            console.warn(`⚠️  Warning: Unexpected video extension "${ext}" for ${src}`);
        }

        // Check if source file exists (during build)
        const sourceFilePath = path.join('./_site', cleanSrc);
        if (!missingAssets.has(src)) {
            // Only check and warn once per unique asset
            if (!fs.existsSync(sourceFilePath)) {
                // Also check in _src/ directory
                const srcFilePath = path.join('./_src', cleanSrc);
                if (!fs.existsSync(srcFilePath)) {
                    console.warn(`⚠️  Warning: Video file not found: ${src}`);
                    console.warn(`   Expected at: ${srcFilePath} or ${sourceFilePath}`);
                    missingAssets.add(src);
                }
            }
        }

        // Build paths to optimized video assets
        // Pre-generated by `npm run preprocess:videos` and committed next to the MP4
        const videoWebm = `/${nameWithoutExt}.webm`;  // WebM version (better compression)
        const videoMp4 = src;                          // Original MP4 (fallback)
        const posterWebp = `/${nameWithoutExt}.webp`; // Poster image (first frame)

        // Process video attributes with defaults
        // All attributes default to true except controls (defaults false)
        // Can be overridden: {% lazyVideo "path", "", "", {autoplay: false} %}
        const autoplay = attributes.autoplay !== false;        // Auto-play when visible
        const loop = attributes.loop !== false;                // Loop continuously
        const muted = attributes.muted !== false;              // Muted (required for autoplay)
        const playsinline = attributes.playsinline !== false;  // Inline on iOS
        const controls = attributes.controls === true;         // Playback controls

        // Generate <video> element with lazy loading markup
        // data-src (instead of src) prevents immediate loading
        // video-lazy-loading.js promotes data-src → src when needed
        return `<video ${className ? `class="${className}"` : ''} ${autoplay ? 'autoplay' : ''} ${loop ? 'loop' : ''} ${muted ? 'muted' : ''} ${playsinline ? 'playsinline' : ''} ${controls ? 'controls' : ''} ${ariaLabel ? `aria-label="${ariaLabel}"` : ''} poster="${posterWebp}" data-video-lazy><source data-src="${videoWebm}" type="video/webm"><source data-src="${videoMp4}" type="video/mp4"></video>`;
    });
};
