/* global WebSocket, URL */
// tests/layout-check.js
//
// Layout Regression Check
//
// Builds `main` in a temporary git worktree and the current branch in `_site`,
// serves both, opens every page at target viewport widths (deviceScaleFactor: 2)
// in headless Chrome, scrolls through each page so lazy images load, records
// page height and every <img>'s x, y, width, and height, and fails (exit 1) if
// any image's size or x position differs by > 1px or page height differs by > 3px.
//
// Usage:
//   npm run check:layout
//   node tests/layout-check.js

const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { execFileSync, spawn } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const BRANCH_SITE_DIR = path.join(ROOT_DIR, '_site');
const WORK_SRC_DIR = path.join(ROOT_DIR, '_src', 'work');

const WIDTHS = [390, 768, 1024, 1440, 1920, 2560];
const VIEWPORT_HEIGHT = 900;
const DEVICE_SCALE_FACTOR = 2;
const IMAGE_DIFF_THRESHOLD_PX = 1;
const HEIGHT_DIFF_THRESHOLD_PX = 3;
const CONCURRENCY = 2;

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.webmanifest': 'application/manifest+json; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
};

function runGit(args, cwd = ROOT_DIR) {
    return execFileSync('git', args, {
        cwd,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
}

function resolveMainRef() {
    for (const ref of ['main', 'origin/main']) {
        try {
            runGit(['rev-parse', '--verify', ref]);
            return ref;
        } catch {
            // Try next candidate
        }
    }
    throw new Error('Could not find a `main` or `origin/main` git ref to compare against.');
}

function createMainWorktree(mainRef) {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'layout-check-main-'));
    let worktreeCreated = false;
    const nodeModulesSrc = path.join(ROOT_DIR, 'node_modules');
    const nodeModulesDest = path.join(tempDir, 'node_modules');

    const cleanup = () => {
        try {
            if (fs.existsSync(nodeModulesDest) && fs.lstatSync(nodeModulesDest).isSymbolicLink()) {
                fs.unlinkSync(nodeModulesDest);
            }
        } catch {
            // Best-effort cleanup
        }
        if (worktreeCreated) {
            try {
                runGit(['worktree', 'remove', '--force', tempDir]);
            } catch {
                // Fall back to fs removal + prune below
            }
        }
        try {
            fs.rmSync(tempDir, { recursive: true, force: true });
        } catch {
            // Best-effort cleanup
        }
        if (worktreeCreated) {
            try {
                runGit(['worktree', 'prune']);
            } catch {
                // Best-effort cleanup
            }
        }
    };

    try {
        runGit(['worktree', 'add', '--detach', tempDir, mainRef]);
        worktreeCreated = true;

        if (fs.existsSync(nodeModulesSrc) && !fs.existsSync(nodeModulesDest)) {
            fs.symlinkSync(nodeModulesSrc, nodeModulesDest, 'dir');
        }
    } catch (err) {
        cleanup();
        throw err;
    }

    return { tempDir, cleanup };
}

function runNpmBuild(cwd, label) {
    return new Promise((resolve, reject) => {
        const startTime = Date.now();
        console.log(`Building ${label}...`);
        const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
        const child = spawn(npmCmd, ['run', 'build'], {
            cwd,
            env: process.env,
            stdio: ['ignore', 'pipe', 'pipe'],
        });

        const chunks = [];
        child.stdout.on('data', (chunk) => chunks.push(chunk));
        child.stderr.on('data', (chunk) => chunks.push(chunk));

        child.on('error', (err) => {
            reject(new Error(`Failed to start build for ${label}: ${err.message}`));
        });

        child.on('close', (code) => {
            const elapsedSec = ((Date.now() - startTime) / 1000).toFixed(1);
            if (code !== 0) {
                const output = Buffer.concat(chunks).toString('utf8');
                reject(
                    new Error(`Build for ${label} failed (exit ${code}):\n${output}`)
                );
                return;
            }
            console.log(`  ✓ ${label} built in ${elapsedSec}s`);
            resolve();
        });
    });
}

function discoverPages() {
    const pages = ['/'];
    if (fs.existsSync(WORK_SRC_DIR)) {
        const workFiles = fs
            .readdirSync(WORK_SRC_DIR)
            .filter((name) => name.endsWith('.html'))
            .sort();
        for (const file of workFiles) {
            const slug = file.replace(/\.html$/, '');
            pages.push(`/work/${slug}/`);
        }
    }
    return pages;
}

function resolveStaticFile(siteDir, urlPathname) {
    let decodedPath;
    try {
        decodedPath = decodeURIComponent(urlPathname);
    } catch {
        return null;
    }

    const relative = decodedPath.replace(/^\/+/, '');
    const candidates = [];

    if (decodedPath.endsWith('/')) {
        candidates.push(path.join(siteDir, relative, 'index.html'));
    } else {
        candidates.push(path.join(siteDir, relative));
        if (!path.extname(relative)) {
            candidates.push(path.join(siteDir, relative, 'index.html'));
            candidates.push(path.join(siteDir, `${relative}.html`));
        }
    }

    for (const candidate of candidates) {
        const resolved = path.resolve(candidate);
        if (resolved !== siteDir && !resolved.startsWith(siteDir + path.sep)) {
            continue;
        }
        try {
            const stat = fs.statSync(resolved);
            if (stat.isFile()) {
                return { filePath: resolved, stat };
            }
        } catch {
            // Try next candidate
        }
    }

    return null;
}

function createStaticServer(siteDir) {
    const resolvedRoot = path.resolve(siteDir);
    const server = http.createServer((req, res) => {
        const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
        const match = resolveStaticFile(resolvedRoot, reqUrl.pathname);

        if (!match) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Not found');
            return;
        }

        const { filePath, stat } = match;
        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        const range = req.headers.range;

        if (range) {
            const bytesMatch = /^bytes=(\d*)-(\d*)$/.exec(range);
            if (bytesMatch) {
                const start = bytesMatch[1] ? parseInt(bytesMatch[1], 10) : 0;
                const end = bytesMatch[2]
                    ? Math.min(parseInt(bytesMatch[2], 10), stat.size - 1)
                    : stat.size - 1;

                if (start <= end && start < stat.size) {
                    res.writeHead(206, {
                        'Content-Type': contentType,
                        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
                        'Accept-Ranges': 'bytes',
                        'Content-Length': end - start + 1,
                    });
                    fs.createReadStream(filePath, { start, end }).pipe(res);
                    return;
                }
            }
        }

        res.writeHead(200, {
            'Content-Type': contentType,
            'Content-Length': stat.size,
            'Accept-Ranges': 'bytes',
        });
        fs.createReadStream(filePath).pipe(res);
    });

    return new Promise((resolve, reject) => {
        server.on('error', reject);
        server.listen(0, '127.0.0.1', () => {
            const address = server.address();
            resolve({
                server,
                port: address.port,
                url: `http://127.0.0.1:${address.port}`,
                close: () => new Promise((done) => server.close(() => done())),
            });
        });
    });
}

function findChromeBinary() {
    const candidates = [
        process.env.CHROME_PATH,
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Chromium.app/Contents/MacOS/Chromium',
        '/usr/bin/google-chrome',
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
    ].filter(Boolean);

    for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
            return candidate;
        }
    }

    for (const cmd of ['google-chrome', 'chromium', 'chromium-browser']) {
        try {
            const resolved = execFileSync('which', [cmd], { encoding: 'utf8' }).trim();
            if (resolved) return resolved;
        } catch {
            // Try next command
        }
    }

    throw new Error(
        'Could not find Chrome/Chromium binary. Set CHROME_PATH to your browser executable.'
    );
}

function launchChrome(chromePath, userDataDir) {
    return new Promise((resolve, reject) => {
        const args = [
            '--headless=new',
            '--disable-gpu',
            '--no-sandbox',
            '--disable-dev-shm-usage',
            '--remote-debugging-port=0',
            `--user-data-dir=${userDataDir}`,
            '--disable-background-timer-throttling',
            '--disable-backgrounding-occluded-windows',
            '--disable-renderer-backgrounding',
            'about:blank',
        ];

        const proc = spawn(chromePath, args, {
            stdio: ['ignore', 'ignore', 'pipe'],
        });

        let stderrBuffer = '';
        let settled = false;

        const timeout = setTimeout(() => {
            if (!settled) {
                settled = true;
                proc.kill('SIGKILL');
                reject(new Error(`Timed out waiting for Chrome DevTools:\n${stderrBuffer}`));
            }
        }, 15000);

        proc.stderr.on('data', (chunk) => {
            stderrBuffer += chunk.toString('utf8');
            const match = stderrBuffer.match(/DevTools listening on (ws:\/\/[^\s]+)/);
            if (match && !settled) {
                settled = true;
                clearTimeout(timeout);
                resolve({ proc, wsUrl: match[1] });
            }
        });

        proc.on('error', (err) => {
            if (!settled) {
                settled = true;
                clearTimeout(timeout);
                reject(err);
            }
        });

        proc.on('exit', (code) => {
            if (!settled) {
                settled = true;
                clearTimeout(timeout);
                reject(new Error(`Chrome exited early (code ${code}):\n${stderrBuffer}`));
            }
        });
    });
}

class CdpClient {
    constructor(ws) {
        this.ws = ws;
        this.nextId = 1;
        this.pending = new Map();
        this.eventHandlers = new Map();

        ws.addEventListener('message', (event) => {
            const msg = JSON.parse(event.data);
            if (msg.id !== undefined) {
                const entry = this.pending.get(msg.id);
                if (entry) {
                    this.pending.delete(msg.id);
                    if (msg.error) {
                        entry.reject(new Error(`${entry.method}: ${msg.error.message}`));
                    } else {
                        entry.resolve(msg.result);
                    }
                }
            } else if (msg.method) {
                const handlers = this.eventHandlers.get(msg.method);
                if (handlers) {
                    for (const handler of handlers) {
                        handler(msg.params || {}, msg.sessionId);
                    }
                }
            }
        });

        ws.addEventListener('close', () => {
            for (const entry of this.pending.values()) {
                entry.reject(new Error(`CDP socket closed while waiting for ${entry.method}`));
            }
            this.pending.clear();
        });
    }

    static connect(wsUrl) {
        return new Promise((resolve, reject) => {
            const ws = new WebSocket(wsUrl);
            ws.addEventListener('open', () => resolve(new CdpClient(ws)), { once: true });
            ws.addEventListener(
                'error',
                () => reject(new Error(`Failed to connect to CDP at ${wsUrl}`)),
                { once: true }
            );
        });
    }

    send(method, params = {}, sessionId = undefined) {
        return new Promise((resolve, reject) => {
            const id = this.nextId++;
            this.pending.set(id, { resolve, reject, method });
            const payload = sessionId ? { id, method, params, sessionId } : { id, method, params };
            this.ws.send(JSON.stringify(payload));
        });
    }

    waitForEvent(method, sessionId, timeoutMs = 30000) {
        return new Promise((resolve, reject) => {
            const cleanup = () => {
                clearTimeout(timer);
                const handlers = this.eventHandlers.get(method);
                if (handlers) {
                    handlers.delete(handler);
                }
            };
            const handler = (params, eventSessionId) => {
                if (sessionId && eventSessionId !== sessionId) return;
                cleanup();
                resolve(params);
            };
            if (!this.eventHandlers.has(method)) {
                this.eventHandlers.set(method, new Set());
            }
            this.eventHandlers.get(method).add(handler);
            const timer = setTimeout(() => {
                cleanup();
                reject(new Error(`Timed out waiting for CDP event ${method}`));
            }, timeoutMs);
        });
    }

    close() {
        this.ws.close();
    }
}

const IN_PAGE_MEASURE_SCRIPT = `
(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const nextFrames = () =>
        new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

    const waitForImgLoaded = (img, timeoutMs = 8000) => {
        if (img.complete && img.naturalWidth > 0) {
            return Promise.resolve();
        }
        return new Promise((resolve) => {
            let done = false;
            const finish = () => {
                if (done) return;
                done = true;
                clearTimeout(timer);
                img.removeEventListener('load', finish);
                img.removeEventListener('error', finish);
                resolve();
            };
            const timer = setTimeout(finish, timeoutMs);
            img.addEventListener('load', finish, { once: true });
            img.addEventListener('error', finish, { once: true });
        });
    };

    if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
    }

    // Scroll step-by-step down the page so lazy images and IntersectionObservers trigger
    const step = Math.max(200, Math.floor(window.innerHeight * 0.6));
    let y = 0;
    while (true) {
        window.scrollTo(0, y);
        await sleep(100);
        const maxScroll = Math.max(
            document.documentElement.scrollHeight,
            document.body ? document.body.scrollHeight : 0
        );
        if (y >= maxScroll) break;
        y += step;
    }

    // Ensure every lazy image has been scrolled into view and loaded (note: unstarted
    // loading="lazy" images report img.complete === true with naturalWidth === 0)
    const allImgs = Array.from(document.querySelectorAll('img'));
    for (const img of allImgs) {
        if (!img.complete || img.naturalWidth === 0) {
            img.scrollIntoView({ behavior: 'instant', block: 'center' });
            await sleep(50);
            await waitForImgLoaded(img, 8000);
        }
    }

    // Ensure IntersectionObserver-driven animations (.image-loading, .scroll-animate)
    // have intersected the viewport even if earlier images shifted page height
    const observerSelector = '.image-loading, .scroll-animate:not(.scroll-animate-visible)';
    for (let round = 0; round < 3; round++) {
        const pendingEls = Array.from(document.querySelectorAll(observerSelector)).filter(
            (el) => el.getClientRects().length > 0
        );
        if (pendingEls.length === 0) break;
        for (const el of pendingEls) {
            el.scrollIntoView({ behavior: 'instant', block: 'center' });
            await nextFrames();
        }
        await sleep(100);
    }

    // Wait for visible image-loading classes to clear (up to 3s)
    const animDeadline = Date.now() + 3000;
    while (Date.now() < animDeadline) {
        const loadingEls = Array.from(document.querySelectorAll('.image-loading')).filter(
            (el) => el.getClientRects().length > 0
        );
        if (loadingEls.length === 0) break;
        await sleep(50);
    }

    // Scroll back to top so viewport coordinates match document coordinates
    window.scrollTo(0, 0);
    await nextFrames();

    // Wait for finite CSS transitions/animations (e.g. .scroll-animate, .image-loaded)
    if (document.getAnimations) {
        for (let pass = 0; pass < 2; pass++) {
            const finiteAnims = document
                .getAnimations({ subtree: true })
                .filter((a) => {
                    const timing = a.effect && a.effect.getTiming ? a.effect.getTiming() : null;
                    return !timing || timing.iterations !== Infinity;
                });
            if (finiteAnims.length === 0) break;
            await Promise.race([
                Promise.all(finiteAnims.map((a) => a.finished.catch(() => {}))),
                sleep(2500),
            ]);
            await nextFrames();
        }
    }

    const pageHeight = document.documentElement.scrollHeight;
    const imgs = allImgs.map((img, index) => {
        const rect = img.getBoundingClientRect();
        return {
            index,
            src: img.getAttribute('src') || '',
            currentSrc: img.currentSrc || '',
            complete: img.complete,
            naturalWidth: img.naturalWidth,
            naturalHeight: img.naturalHeight,
            x: rect.x + window.scrollX,
            y: rect.y + window.scrollY,
            width: rect.width,
            height: rect.height,
        };
    });

    return { pageHeight, imgs };
})()
`;

async function measurePage(cdp, baseUrl, pagePath, width) {
    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
    try {
        const { sessionId } = await cdp.send('Target.attachToTarget', {
            targetId,
            flatten: true,
        });

        await cdp.send('Page.enable', {}, sessionId);
        await cdp.send('Network.enable', {}, sessionId);
        await cdp.send(
            'Network.setBlockedURLs',
            { urls: ['*googletagmanager.com*', '*google-analytics.com*'] },
            sessionId
        );
        await cdp.send(
            'Emulation.setDeviceMetricsOverride',
            {
                width,
                height: VIEWPORT_HEIGHT,
                deviceScaleFactor: DEVICE_SCALE_FACTOR,
                mobile: false,
            },
            sessionId
        );

        const loadPromise = cdp.waitForEvent('Page.loadEventFired', sessionId, 30000);
        await cdp.send('Page.navigate', { url: `${baseUrl}${pagePath}` }, sessionId);
        await loadPromise;

        const evalResult = await cdp.send(
            'Runtime.evaluate',
            {
                expression: IN_PAGE_MEASURE_SCRIPT,
                awaitPromise: true,
                returnByValue: true,
            },
            sessionId
        );

        if (evalResult.exceptionDetails) {
            throw new Error(
                `Page evaluation error on ${pagePath} @ ${width}px: ${
                    evalResult.exceptionDetails.text || 'Unknown error'
                }`
            );
        }

        return evalResult.result.value;
    } finally {
        try {
            await cdp.send('Target.closeTarget', { targetId });
        } catch {
            // Target may already be closed
        }
    }
}

function keyImagesBySrc(imgs) {
    const counts = new Map();
    const keyed = new Map();
    for (const img of imgs) {
        const occ = counts.get(img.src) || 0;
        counts.set(img.src, occ + 1);
        keyed.set(`${img.src}#${occ}`, img);
    }
    return keyed;
}

function fmt(n) {
    return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

function compareMeasurements(pagePath, width, mainData, branchData) {
    const issues = [];
    const notes = [];

    const heightDiff = Math.abs(branchData.pageHeight - mainData.pageHeight);
    if (heightDiff > HEIGHT_DIFF_THRESHOLD_PX) {
        issues.push({
            type: 'height',
            pagePath,
            width,
            mainHeight: mainData.pageHeight,
            branchHeight: branchData.pageHeight,
            diff: branchData.pageHeight - mainData.pageHeight,
        });
    }

    const mainKeyed = keyImagesBySrc(mainData.imgs);
    const branchKeyed = keyImagesBySrc(branchData.imgs);

    for (const [key, mainImg] of mainKeyed.entries()) {
        const branchImg = branchKeyed.get(key);
        if (!branchImg) {
            notes.push(`Image removed on branch: ${mainImg.src} (index ${mainImg.index})`);
            continue;
        }

        if (mainImg.naturalWidth === 0 || branchImg.naturalWidth === 0) {
            notes.push(
                `Image failed to load (${mainImg.src}): main=${mainImg.naturalWidth}x${mainImg.naturalHeight}, branch=${branchImg.naturalWidth}x${branchImg.naturalHeight}`
            );
        }

        const dx = Math.abs(branchImg.x - mainImg.x);
        const dw = Math.abs(branchImg.width - mainImg.width);
        const dh = Math.abs(branchImg.height - mainImg.height);

        if (
            dx > IMAGE_DIFF_THRESHOLD_PX ||
            dw > IMAGE_DIFF_THRESHOLD_PX ||
            dh > IMAGE_DIFF_THRESHOLD_PX
        ) {
            issues.push({
                type: 'image',
                pagePath,
                width,
                src: mainImg.src,
                index: branchImg.index,
                main: mainImg,
                branch: branchImg,
                dx: branchImg.x - mainImg.x,
                dy: branchImg.y - mainImg.y,
                dw: branchImg.width - mainImg.width,
                dh: branchImg.height - mainImg.height,
            });
        }
    }

    for (const [key, branchImg] of branchKeyed.entries()) {
        if (!mainKeyed.has(key)) {
            notes.push(`New image on branch: ${branchImg.src} (index ${branchImg.index})`);
        }
    }

    return { issues, notes };
}

async function runPool(items, concurrency, worker) {
    const results = new Array(items.length);
    let nextIndex = 0;

    async function runWorker() {
        while (nextIndex < items.length) {
            const current = nextIndex++;
            results[current] = await worker(items[current], current);
        }
    }

    const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => runWorker());
    await Promise.all(workers);
    return results;
}

async function main() {
    console.log('📐 Running Layout Regression Check\n');

    const mainRef = resolveMainRef();
    const pages = discoverPages();
    const worktree = createMainWorktree(mainRef);
    const chromeUserDir = fs.mkdtempSync(path.join(os.tmpdir(), 'layout-check-chrome-'));

    let mainServer;
    let branchServer;
    let chromeProc;
    let cdp;

    const cleanupAll = async () => {
        if (cdp) {
            try {
                cdp.close();
            } catch {
                // Ignore close error
            }
            cdp = null;
        }
        if (chromeProc && !chromeProc.killed) {
            try {
                chromeProc.kill('SIGKILL');
            } catch {
                // Ignore kill error
            }
            chromeProc = null;
        }
        if (mainServer) {
            await mainServer.close().catch(() => {});
            mainServer = null;
        }
        if (branchServer) {
            await branchServer.close().catch(() => {});
            branchServer = null;
        }
        try {
            fs.rmSync(chromeUserDir, { recursive: true, force: true });
        } catch {
            // Best-effort cleanup
        }
        worktree.cleanup();
    };

    const handleSignal = async (signal) => {
        console.error(`\nReceived ${signal}, cleaning up...`);
        await cleanupAll();
        process.exit(1);
    };
    process.once('SIGINT', handleSignal);
    process.once('SIGTERM', handleSignal);

    try {
        await runNpmBuild(worktree.tempDir, `main (${mainRef})`);
        await runNpmBuild(ROOT_DIR, 'current branch (_site)');

        const mainSiteDir = path.join(worktree.tempDir, '_site');
        mainServer = await createStaticServer(mainSiteDir);
        branchServer = await createStaticServer(BRANCH_SITE_DIR);

        console.log(`\nServing main   → ${mainServer.url}`);
        console.log(`Serving branch → ${branchServer.url}`);

        const chromePath = findChromeBinary();
        const launched = await launchChrome(chromePath, chromeUserDir);
        chromeProc = launched.proc;
        cdp = await CdpClient.connect(launched.wsUrl);

        // Filter to pages present in both builds (note new/missing pages cleanly)
        const comparablePairs = [];
        for (const pagePath of pages) {
            const inMain = resolveStaticFile(mainSiteDir, pagePath);
            const inBranch = resolveStaticFile(BRANCH_SITE_DIR, pagePath);
            if (!inBranch) {
                console.log(`⚠️  Skipping ${pagePath} (not built in _site)`);
                continue;
            }
            if (!inMain) {
                console.log(`ℹ️  Skipping ${pagePath} (new page, not present on ${mainRef})`);
                continue;
            }
            for (const width of WIDTHS) {
                comparablePairs.push({ pagePath, width });
            }
        }

        console.log(
            `\nMeasuring ${comparablePairs.length} page/viewport combinations (scale ${DEVICE_SCALE_FACTOR}x)...\n`
        );

        const jobs = [];
        for (const { pagePath, width } of comparablePairs) {
            jobs.push({ side: 'main', baseUrl: mainServer.url, pagePath, width });
            jobs.push({ side: 'branch', baseUrl: branchServer.url, pagePath, width });
        }

        const measurements = new Map();
        await runPool(jobs, CONCURRENCY, async (job) => {
            const data = await measurePage(cdp, job.baseUrl, job.pagePath, job.width);
            measurements.set(`${job.side}:${job.pagePath}:${job.width}`, data);
        });

        const allIssues = [];
        for (const pagePath of pages) {
            const pageWidths = comparablePairs.filter((p) => p.pagePath === pagePath);
            if (pageWidths.length === 0) continue;

            const pageIssues = [];
            const pageNotes = new Set();

            for (const { width } of pageWidths) {
                const mainData = measurements.get(`main:${pagePath}:${width}`);
                const branchData = measurements.get(`branch:${pagePath}:${width}`);
                const { issues, notes } = compareMeasurements(pagePath, width, mainData, branchData);
                pageIssues.push(...issues);
                notes.forEach((n) => pageNotes.add(`${width}px: ${n}`));
            }

            if (pageIssues.length === 0) {
                console.log(`✓ ${pagePath} (${pageWidths.length} widths)`);
            } else {
                console.log(`✗ ${pagePath} (${pageIssues.length} regression(s))`);
                allIssues.push(...pageIssues);
            }

            for (const note of pageNotes) {
                console.log(`   note: ${note}`);
            }
        }

        console.log('\n' + '='.repeat(60));
        if (allIssues.length === 0) {
            console.log(
                `✅ Layout check passed (${comparablePairs.length} page/viewport checks, 0 regressions)`
            );
            console.log('='.repeat(60) + '\n');
            return 0;
        }

        console.log(`❌ Found ${allIssues.length} layout regression(s):\n`);
        for (const issue of allIssues) {
            if (issue.type === 'height') {
                const sign = issue.diff >= 0 ? '+' : '';
                console.log(
                    `  [HEIGHT] ${issue.pagePath} @ ${issue.width}px: ` +
                        `main=${fmt(issue.mainHeight)}px, branch=${fmt(issue.branchHeight)}px ` +
                        `(diff ${sign}${fmt(issue.diff)}px, limit ±${HEIGHT_DIFF_THRESHOLD_PX}px)`
                );
            } else {
                console.log(
                    `  [IMAGE]  ${issue.pagePath} @ ${issue.width}px — ${issue.src} (#${issue.index})\n` +
                        `           main:   x=${fmt(issue.main.x)}, y=${fmt(issue.main.y)}, ` +
                        `w=${fmt(issue.main.width)}, h=${fmt(issue.main.height)}\n` +
                        `           branch: x=${fmt(issue.branch.x)}, y=${fmt(issue.branch.y)}, ` +
                        `w=${fmt(issue.branch.width)}, h=${fmt(issue.branch.height)}\n` +
                        `           delta:  dx=${fmt(issue.dx)}, dw=${fmt(issue.dw)}, dh=${fmt(issue.dh)} (limit ±${IMAGE_DIFF_THRESHOLD_PX}px)`
                );
            }
        }
        console.log('\n' + '='.repeat(60) + '\n');
        return 1;
    } finally {
        process.removeListener('SIGINT', handleSignal);
        process.removeListener('SIGTERM', handleSignal);
        await cleanupAll();
    }
}

main()
    .then((exitCode) => process.exit(exitCode))
    .catch((err) => {
        console.error('\n❌ Layout check error:', err.message || err);
        process.exit(1);
    });
