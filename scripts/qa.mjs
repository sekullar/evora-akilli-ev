import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import puppeteer from 'puppeteer-core';

const execFileAsync = promisify(execFile);
const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const QA_DIR = path.join(ROOT, 'qa');
const SCREENS_DIR = path.join(QA_DIR, 'screens');
const LH_DIR = path.join(QA_DIR, 'lighthouse');

fs.mkdirSync(SCREENS_DIR, { recursive: true });
fs.mkdirSync(LH_DIR, { recursive: true });

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

const CHROME_PATH = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!CHROME_PATH) {
  console.error('No Chrome or Edge executable found.');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(reqUrl.pathname);

      let filePath = path.join(DIST_DIR, pathname);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      } else if (!fs.existsSync(filePath) && !path.extname(filePath)) {
        const candidate = path.join(filePath, 'index.html');
        if (fs.existsSync(candidate)) filePath = candidate;
      }

      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        const notFoundFile = path.join(DIST_DIR, '404.html');
        res.writeHead(404, { 'Content-Type': MIME['.html'] });
        fs.createReadStream(notFoundFile).pipe(res);
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable',
      });
      fs.createReadStream(filePath).pipe(res);
    });

    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

const PAGES = [
  { id: 'home-tr', path: '/', expectedAlt: '/en/' },
  { id: 'home-en', path: '/en/', expectedAlt: '/' },
  { id: 'products-tr', path: '/urunler/', expectedAlt: '/en/products/' },
  { id: 'products-en', path: '/en/products/', expectedAlt: '/urunler/' },
  { id: 'product-akilli-isik-tr', path: '/urunler/akilli-isik/', expectedAlt: '/en/products/akilli-isik/' },
  { id: 'product-akilli-isik-en', path: '/en/products/akilli-isik/', expectedAlt: '/urunler/akilli-isik/' },
  { id: 'product-akilli-kamera-tr', path: '/urunler/akilli-kamera/', expectedAlt: '/en/products/akilli-kamera/' },
  { id: 'product-akilli-kamera-en', path: '/en/products/akilli-kamera/', expectedAlt: '/urunler/akilli-kamera/' },
  { id: 'product-termostat-tr', path: '/urunler/termostat/', expectedAlt: '/en/products/termostat/' },
  { id: 'product-termostat-en', path: '/en/products/termostat/', expectedAlt: '/urunler/termostat/' },
  { id: 'product-akilli-priz-tr', path: '/urunler/akilli-priz/', expectedAlt: '/en/products/akilli-priz/' },
  { id: 'product-akilli-priz-en', path: '/en/products/akilli-priz/', expectedAlt: '/urunler/akilli-priz/' },
  { id: 'product-akilli-kilit-tr', path: '/urunler/akilli-kilit/', expectedAlt: '/en/products/akilli-kilit/' },
  { id: 'product-akilli-kilit-en', path: '/en/products/akilli-kilit/', expectedAlt: '/urunler/akilli-kilit/' },
  { id: 'how-it-works-tr', path: '/nasil-calisir/', expectedAlt: '/en/how-it-works/' },
  { id: 'how-it-works-en', path: '/en/how-it-works/', expectedAlt: '/nasil-calisir/' },
  { id: 'contact-tr', path: '/iletisim/', expectedAlt: '/en/contact/' },
  { id: 'contact-en', path: '/en/contact/', expectedAlt: '/iletisim/' },
  { id: '404', path: '/404.html', expectedAlt: null },
];

const SCREENSHOT_WIDTHS = [390, 768, 1440];
const OVERFLOW_WIDTHS = [320, 390, 768, 1024, 1440, 1920];

async function revealAllAndWait(page) {
  await page.evaluate(async () => {
    const step = 450;
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });
    await new Promise((r) => setTimeout(r, 80));
    window.scrollTo({ top: 0, behavior: 'instant' });
    await document.fonts.ready;
    const imgs = Array.from(document.querySelectorAll('img'));
    await Promise.all(
      imgs.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((r) => {
          img.onload = r;
          img.onerror = r;
        });
      })
    );
  });
  await new Promise((r) => setTimeout(r, 500));
}

function measureDistSizes() {
  let totalBytes = 0;
  const images = [];
  const jsFiles = [];
  const cssFiles = [];

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        const size = fs.statSync(full).size;
        totalBytes += size;
        const rel = path.relative(DIST_DIR, full).replace(/\\/g, '/');
        if (/\.(avif|webp|jpg|jpeg|png)$/i.test(entry.name)) {
          images.push({ file: rel, bytes: size });
        } else if (/\.js$/i.test(entry.name)) {
          jsFiles.push({ file: rel, bytes: size });
        } else if (/\.css$/i.test(entry.name)) {
          cssFiles.push({ file: rel, bytes: size });
        }
      }
    }
  }
  walk(DIST_DIR);
  return { totalBytes, imageCount: images.length, images, jsFiles, cssFiles };
}

async function runLighthouse(baseUrl) {
  const targets = [
    { id: 'home-tr', path: '/' },
    { id: 'products-tr', path: '/urunler/' },
    { id: 'how-it-works-tr', path: '/nasil-calisir/' },
  ];

  const results = {};
  for (const t of targets) {
    const outJson = path.join(LH_DIR, `${t.id}.json`);
    const url = `${baseUrl}${t.path}`;
    console.log(`Running Lighthouse (mobile) on ${t.path}...`);
    try {
      await execFileAsync(
        'cmd.exe',
        [
          '/c',
          'npx',
          '-y',
          'lighthouse',
          url,
          '--output=json',
          `--output-path=${outJson}`,
          '--only-categories=performance,accessibility,best-practices,seo',
          '--chrome-flags=--headless=new --no-sandbox --disable-gpu',
          '--quiet',
        ],
        {
          env: { ...process.env, CHROME_PATH },
          timeout: 180000,
          maxBuffer: 20 * 1024 * 1024,
        }
      );

      const raw = JSON.parse(fs.readFileSync(outJson, 'utf8'));
      const cats = raw.categories;
      results[t.id] = {
        url: t.path,
        performance: Math.round((cats.performance?.score ?? 0) * 100),
        accessibility: Math.round((cats.accessibility?.score ?? 0) * 100),
        bestPractices: Math.round((cats['best-practices']?.score ?? 0) * 100),
        seo: Math.round((cats.seo?.score ?? 0) * 100),
        lcpMs: Math.round(raw.audits['largest-contentful-paint']?.numericValue ?? 0),
        cls: Number((raw.audits['cumulative-layout-shift']?.numericValue ?? 0).toFixed(4)),
        tbtMs: Math.round(raw.audits['total-blocking-time']?.numericValue ?? 0),
      };
      console.log(`  -> ${t.id}:`, results[t.id]);
    } catch (err) {
      results[t.id] = { url: t.path, error: String(err?.message || err) };
      console.error(`  -> Lighthouse failed for ${t.id}:`, err?.message || err);
    }
  }
  fs.writeFileSync(path.join(LH_DIR, 'summary.json'), JSON.stringify(results, null, 2));
  return results;
}

async function main() {
  const { server, baseUrl } = await startStaticServer();
  console.log(`Serving dist/ at ${baseUrl}`);
  console.log(`Browser: ${CHROME_PATH}`);

  const report = {
    timestamp: new Date().toISOString(),
    browser: CHROME_PATH,
    dist: measureDistSizes(),
    pages: {},
    overflowFailures: [],
    consoleErrors: [],
    interactions: {},
    lighthouse: {},
  };

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        report.consoleErrors.push({ url: page.url(), text: msg.text() });
      }
    });
    page.on('pageerror', (err) => {
      report.consoleErrors.push({ url: page.url(), text: err.message });
    });

    for (const item of PAGES) {
      const url = `${baseUrl}${item.path}`;
      const pageResult = { path: item.path, widths: {}, langSwitchOk: null, h1Count: 0 };

      for (const width of OVERFLOW_WIDTHS) {
        const height = width <= 420 ? 844 : width <= 820 ? 1024 : 900;
        await page.setViewport({ width, height, deviceScaleFactor: 1 });
        await page.goto(url, { waitUntil: 'networkidle0' });

        if (SCREENSHOT_WIDTHS.includes(width)) {
          await revealAllAndWait(page);
          const shotPath = path.join(SCREENS_DIR, `${item.id}-${width}.png`);
          await page.screenshot({ path: shotPath, fullPage: true });
        }

        const metrics = await page.evaluate(() => {
          const sw = document.documentElement.scrollWidth;
          const iw = window.innerWidth;
          const h1s = document.querySelectorAll('h1').length;
          const title = document.title;
          const altLinks = Array.from(document.querySelectorAll('.lang-switch a')).map((a) => ({
            lang: a.getAttribute('data-lang-choice'),
            href: a.getAttribute('href'),
            current: a.getAttribute('aria-current'),
          }));
          return { scrollWidth: sw, innerWidth: iw, overflow: sw > iw, h1s, title, altLinks };
        });

        pageResult.widths[width] = {
          scrollWidth: metrics.scrollWidth,
          innerWidth: metrics.innerWidth,
          overflow: metrics.overflow,
        };
        if (metrics.overflow) {
          report.overflowFailures.push({ page: item.id, width, ...metrics });
        }
        if (width === 1440) {
          pageResult.h1Count = metrics.h1s;
          pageResult.title = metrics.title;
          if (item.expectedAlt) {
            const targetChoice = item.id.endsWith('-tr') ? 'en' : 'tr';
            const match = metrics.altLinks.find((l) => l.lang === targetChoice);
            pageResult.langSwitchOk = match?.href === item.expectedAlt;
          }
        }
      }

      report.pages[item.id] = pageResult;
      console.log(
        `Checked ${item.id}: h1=${pageResult.h1Count}, langSwitch=${pageResult.langSwitchOk}, overflow=${Object.values(pageResult.widths).some((w) => w.overflow)}`
      );
    }

    // Interactive state tests & extra state screenshots
    // 1. Hero light switch (mouse + keyboard) & state screenshots
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle0' });
    await revealAllAndWait(page);

    const beforeSwitch = await page.evaluate(() => ({
      checked: document.querySelector('[data-light-switch]')?.getAttribute('aria-checked'),
      state: document.querySelector('[data-hero-section]')?.getAttribute('data-light-state'),
      status: document.querySelector('[data-light-status]')?.textContent?.trim(),
    }));

    await page.click('[data-light-switch]');
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(SCREENS_DIR, 'home-tr-1440-light-off.png'), fullPage: false });

    const afterMouseOff = await page.evaluate(() => ({
      checked: document.querySelector('[data-light-switch]')?.getAttribute('aria-checked'),
      state: document.querySelector('[data-hero-section]')?.getAttribute('data-light-state'),
      status: document.querySelector('[data-light-status]')?.textContent?.trim(),
    }));

    await page.focus('[data-light-switch]');
    await page.keyboard.press('Space');
    await new Promise((r) => setTimeout(r, 1000));

    const afterKeyboardOn = await page.evaluate(() => ({
      checked: document.querySelector('[data-light-switch]')?.getAttribute('aria-checked'),
      state: document.querySelector('[data-hero-section]')?.getAttribute('data-light-state'),
      status: document.querySelector('[data-light-status]')?.textContent?.trim(),
    }));

    // Desktop Ürünler dropdown open screenshot
    await page.click('[data-dropdown-btn]');
    await new Promise((r) => setTimeout(r, 250));
    const dropdownOpen = await page.evaluate(
      () => !document.querySelector('[data-dropdown-panel]')?.hasAttribute('hidden')
    );
    await page.screenshot({ path: path.join(SCREENS_DIR, 'home-tr-1440-menu-open.png'), fullPage: false });
    await page.keyboard.press('Escape');

    // Reduced-motion check
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    const reducedMotionDuration = await page.evaluate(() => {
      const el = document.querySelector('.hero__warm-bg');
      return el ? getComputedStyle(el).transitionDuration : null;
    });
    await page.emulateMediaFeatures([]);

    // Mobile drawer screenshot + Escape return focus check
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle0' });
    await page.click('[data-menu-open]');
    await new Promise((r) => setTimeout(r, 200));
    await page.screenshot({ path: path.join(SCREENS_DIR, 'home-tr-390-drawer-open.png'), fullPage: false });
    const drawerState = await page.evaluate(() => ({
      open: !document.querySelector('[data-mobile-drawer]')?.hasAttribute('hidden'),
      bodyLocked: document.body.classList.contains('nav-open'),
    }));
    await page.keyboard.press('Escape');
    const drawerClosedFocusOk = await page.evaluate(
      () => document.activeElement === document.querySelector('[data-menu-open]')
    );

    // Products filter check
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.goto(`${baseUrl}/urunler/`, { waitUntil: 'networkidle0' });
    await page.click('[data-filter-btn="lighting"]');
    const lightingCount = await page.evaluate(
      () => document.querySelectorAll('[data-product-card]:not([hidden])').length
    );
    await page.click('[data-filter-btn="security"]');
    const securityCount = await page.evaluate(
      () => document.querySelectorAll('[data-product-card]:not([hidden])').length
    );
    await page.click('[data-filter-btn="all"]');
    const allCount = await page.evaluate(
      () => document.querySelectorAll('[data-product-card]:not([hidden])').length
    );

    // Contact form validation & success check
    await page.goto(`${baseUrl}/iletisim/`, { waitUntil: 'networkidle0' });
    await page.click('[data-contact-form] button[type="submit"]');
    const invalidCount = await page.evaluate(
      () => document.querySelectorAll('[data-contact-form] [aria-invalid="true"]').length
    );
    await page.type('#contact-name', 'Ahmet Yılmaz');
    await page.type('#contact-email', 'ahmet@evora.com');
    await page.type('#contact-message', 'Başlangıç paketi kurulumu hakkında bilgi almak istiyorum.');
    await page.click('#contact-consent');
    await page.click('[data-contact-form] button[type="submit"]');
    const formSuccessVisible = await page.evaluate(
      () => !document.querySelector('[data-form-success]')?.hasAttribute('hidden')
    );

    // 404 bulb toggle check & screenshot
    await page.goto(`${baseUrl}/404.html`, { waitUntil: 'networkidle0' });
    await page.click('[data-nf-bulb]');
    await new Promise((r) => setTimeout(r, 1000));
    const nfLightOn = await page.evaluate(
      () => document.querySelector('[data-nf-stage]')?.getAttribute('data-light') === 'on'
    );
    await page.screenshot({ path: path.join(SCREENS_DIR, '404-1440-light-on.png'), fullPage: false });

    report.interactions = {
      heroLightSwitch: { beforeSwitch, afterMouseOff, afterKeyboardOn },
      desktopDropdownOpen: dropdownOpen,
      reducedMotionDuration,
      mobileDrawer: { ...drawerState, escapeReturnedFocus: drawerClosedFocusOk },
      productsFilter: { lightingCount, securityCount, allCount },
      contactForm: { emptySubmitInvalidFields: invalidCount, validSubmitSuccessVisible: formSuccessVisible },
      notFoundBulbOn: nfLightOn,
    };
  } finally {
    await browser.close();
  }

  // Run Lighthouse against the still-running local static server
  report.lighthouse = await runLighthouse(baseUrl);

  server.close();
  fs.writeFileSync(path.join(QA_DIR, 'qa-report.json'), JSON.stringify(report, null, 2));
  console.log('\nQA complete! Summary written to qa/qa-report.json');
  console.log('Overflow failures:', report.overflowFailures.length);
  console.log('Console errors:', report.consoleErrors.length);

  if (report.overflowFailures.length > 0 || report.consoleErrors.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
