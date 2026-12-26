# RAPOR_AGY — Evora Web Implementation & Verification Report

**Project:** `<project-folder>`  
**Stack:** Astro 5.7.x (static output), TypeScript, plain CSS with custom properties, minimal vanilla JS islands, `@astrojs/sitemap`, `sharp`, `@fontsource-variable/plus-jakarta-sans`, `@fontsource-variable/inter`  
**Verification Date:** 2026-12-23  
**Git Status:** Zero git commands were executed; `.git` does not exist (`HAS_GIT=False`).

---

## 1. Summary by Phase (A – H)

- **Phase A (Scaffold, Tokens, Shell, i18n, SEO):** Scaffolded Astro 5 static app, copied approved photos (`src/assets/images/`) and Lucide SVGs (`src/assets/icons/`) into the repo, implemented `src/styles/tokens.css` & `src/styles/global.css`, built bilingual route table (`src/i18n/routes.ts`), full TR/EN dictionaries (`src/i18n/tr.ts`, `src/i18n/en.ts`), product data (`src/data/products.ts`), `BaseLayout.astro`, `Header.astro` (desktop nav, `Ürünler` dropdown, `TR | EN` pill switch, accessible mobile drawer), `Footer.astro`, `Breadcrumb.astro`, `Seo.astro`, `JsonLd.astro`, `Icon.astro`, and `public/favicon.svg`.
- **Phase B (Home Page TR + EN):** Implemented `HomeView.astro`, `LightSwitchCard.astro` (signature 900 ms ease-in-out warm/cool hero lighting transition with `<button role="switch" aria-checked>` and live-region announcement), `FeatureCard.astro`, `PhoneMock.astro` (pure HTML/CSS mobile UI + overlapping notification badge), `TestimonialCard.astro`, and `CtaBand.astro`, plus `Organization` + `WebSite` JSON-LD.
- **Phase C (Products & Detail Pages TR + EN):** Built `ProductsView.astro`, `ProductVisualPanel.astro`, `ProductCard.astro`, and `ProductDetailView.astro` for all 5 slugs (`akilli-isik`, `akilli-kamera`, `termostat`, `akilli-priz`, `akilli-kilit`) across TR and EN. Added working accessible category filter (`aria-pressed`, `aria-live="polite"`), dark `Evora Başlangıç Paketi` card, interactive color swatches on `Akıllı Işık` (dynamically tinting panel glow), tailored variant chips on the other 4 products, demo `Sepete Ekle` accessible toast, highlights, related products, and `Product` + `BreadcrumbList` JSON-LD.
- **Phase D (How It Works TR + EN):** Built `HowItWorksView.astro` and `FaqAccordion.astro` with 3 zigzag setup steps (with AVIF/WebP step photos and mint numbered badges), 4 app feature cards, 5 native `<details>`/`<summary>` FAQ items (first open by default, mint active border), and `BreadcrumbList` + `FAQPage` JSON-LD.
- **Phase E (Contact & 404):** Designed and built `ContactView.astro` (TR + EN) strictly from the style guide tokens (52 px inputs, 8 px radius, `#4A90D9` focus ring, `#C2483D` inline errors linked via `aria-describedby` and `aria-invalid`, `?topic=paket` query support, `role="status"` confirmation state, contact info card, and lightweight warm-glow panel instead of a map embed). Built bilingual `src/pages/404.astro` outputting `dist/404.html` with an interactive light-bulb "0" switch.
- **Phase F (SEO/GEO, Sitemap, Assets, A11y, Reduced-Motion):** Created `public/robots.txt`, `public/llms.txt`, and `scripts/generate-og.mjs` generating `public/og-image.jpg` (1200×630). Added a `serialize` hook in `astro.config.mjs` so all 18 indexable localized URLs in `sitemap-0.xml` emit paired `tr`, `en`, and `x-default` `xhtml:link` alternates (excluding `/404.html`). Unified `SITE_URL` via `import.meta.env.SITE`, fixed heading hierarchy on related product cards (`h3`), and audited `prefers-reduced-motion` across all transitions.
- **Phase G (QA & Visual Audit):** Created `scripts/qa.mjs` (`npm run qa`), ran Puppeteer across all 19 routes at 6 widths, captured 61 screenshots in `qa/screens/`, visually inspected screenshots against the Photoshop JPGs, fixed 3 defects discovered during visual review, re-ran full QA + mobile Lighthouse (`qa/lighthouse/`), and verified `npm run preview` returns HTTP 200.
- **Phase H (Documentation):** Authored Turkish `README.md` (with credits, demo caveats, deploy instructions, AI tools, and measured Lighthouse scores) and this `RAPOR_AGY.md`.
- **Phase I (Interactive Home Simulation — `/deneme/` & `/en/try/`):** Added the bilingual "Evini Dene / Try It" interactive isometric home simulation page (`SimRoom.astro`, `SimulationView.astro`, `src/scripts/simulation.ts` at 4.72 KB gzip, zero runtime dependencies), updated desktop/mobile navigation, sitemap hreflang pairs, `404.astro`, and `public/llms.txt`. Reached 21 static routes with zero regressions and mobile Lighthouse **98 / 100 / 100 / 100 (CLS 0)** on both `/deneme/` and `/en/try/`. Full details in `docs/SIMULATION_REPORT.md`.

---

## 2. Deviations from Design (with Reasons)

1. **Desktop `Ürünler` Dropdown Trigger:** `web-anasayfa.jpg` shows `Ürünler` without a caret, while `anasayfa-menu-acik.jpg` shows the dropdown panel. To keep `/urunler/` directly navigable AND make the dropdown reliably accessible by keyboard and touch without relying solely on hover, a compact chevron `<button aria-expanded>` sits right next to the `Ürünler` link.
2. **Dropdown Subtitle Typo Fix:** `anasayfa-menu-acik.jpg` reads `"Ev gelmeden ısıt"` under Termostat; corrected to natural Turkish `"Eve gelmeden ısıt"`.
3. **Mobile Menu Product List (`mobil-ekran2.jpg`):** The mobile PSD mockup listed 4 products inside the expanded `Ürünler` card (omitting `Akıllı Priz`). All 5 products are included in the live mobile drawer with tightened vertical padding so every product is reachable on mobile while keeping the full drawer (`Welcome Home • Hoş Geldin Eve`) comfortably inside 390×844.
4. **5th FAQ Question (`web-icsayfa2.jpg`):** The design shows 4 FAQ items; added a 5th question on warranty and 30-day returns per Section 4 of the brief.
5. **Contact & 404 Pages:** Neither page existed in the Photoshop files; both were designed strictly from `03-Stil_Rehberi/stil_rehberi.jpg` tokens and the inner-page header band pattern.
6. **Desktop Product Detail Layout (`mobil-ekran3.jpg`):** The PSD only included the 390 px mobile screen; desktop uses a balanced 2-column layout (visual panel left, controls & buy bar right) followed by Key Highlights and Related Products sections using identical tokens.
7. **Product Detail Variant Chips:** Per brief, `Akıllı Işık` has the 5-color swatch selector from `mobil-ekran3.jpg`; the other 4 products receive tailored option chip selectors (mount style, connection type, pack size, cylinder fit) instead of color swatches.

---

## 3. Defects Caught During QA & Resolved

1. **Reveal Observer vs Smooth Scroll:** Initial full-page QA screenshots showed lower `[data-reveal]` sections at `opacity: 0` because `html { scroll-behavior: smooth; }` prevented rapid scroll steps from reaching the bottom before capture. Fixed both `BaseLayout.astro` (lowered `threshold` to `0.01` + added passive scroll visibility fallback) and `scripts/qa.mjs` (`behavior: 'instant'`).
2. **`<picture>` Height Inside Aspect-Ratio Wrappers:** Initial `how-it-works-tr-1440.png` showed a white strip below step photos because Astro’s `<picture>` element did not inherit `height: 100%`. Added `:global(picture) { display: block; width: 100%; height: 100%; }` to photo wrappers in `HomeView.astro` and `HowItWorksView.astro`.
3. **Dropdown Hover + Click Toggle Collision:** Clicking `[data-dropdown-btn]` after hovering fired `mouseenter` (opening the menu) followed immediately by `click` (toggling it closed). Added a 400 ms hover-open guard in `Header.astro` so clicking right after hover keeps the menu open.
4. **Windows `npx` Execution in Node 26:** Direct `execFile('npx.cmd', ...)` threw `EINVAL` on Node 26; updated `scripts/qa.mjs` to invoke `cmd.exe /c npx -y lighthouse ...`, after which all 3 Lighthouse audits completed cleanly.

---

## 4. Measured Results

### 4.1 Mobile Lighthouse (`qa/lighthouse/summary.json`, Chrome Headless)

| Page | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|---:|
| Home (`/`) | **99** | **100** | **100** | **100** | 1805 ms | 0 | 0 ms |
| Products (`/urunler/`) | **100** | **100** | **100** | **100** | 1054 ms | 0 | 0 ms |
| How It Works (`/nasil-calisir/`) | **100** | **100** | **100** | **100** | 1206 ms | 0 | 0 ms |

All targets exceeded (Performance >= 90, Accessibility >= 95, Best Practices >= 95, SEO >= 95, CLS 0).

### 4.2 Build & Asset Size Breakdown (`dist/`)

- **Build command:** `npm run build` — **19 static HTML routes** built in **1.11 s**, zero errors, zero unexplained warnings.
- **Preview check:** `npm run preview` served `/` (HTTP 200) and `/en/products/akilli-isik/` (HTTP 200).
- **Total `dist/` size:** **3,832,898 bytes (~3.66 MB)** across **105 files**:
  - HTML (19 pages, includes tiny inlined Astro `<script type="module">` islands & inline Lucide SVGs): **921.6 KB**
  - CSS (5 scoped/shared stylesheets): **61.2 KB** (`24.4 KB`, `20.1 KB`, `6.5 KB`, `5.7 KB`, `4.5 KB`)
  - External JS bundles: **0 bytes** (all minimal vanilla JS islands were inlined cleanly by Astro)
  - Self-hosted Variable Fonts (`woff2`, all subsets): **276.3 KB** (critical preloaded Latin files: Plus Jakarta Sans `27.3 KB` + Inter `48.4 KB` = **75.7 KB**; Latin-ext Turkish subsets: `21.7 KB` + `85.2 KB`)
  - Images (`60` responsive Sharp variants + `og-image.jpg` + `favicon.svg` + originals): **2,564.2 KB**
  - Sitemap, `robots.txt`, `llms.txt`: **9.6 KB**

### 4.3 Optimized Image Weights (Source vs Generated AVIF / WebP)

| Source Image | Source Size | AVIF Range (480–1280w) | WebP Range (480–1280w) |
|---|---:|---:|---:|
| `hero_aile.jpg` | 243.8 KB | 17.9 – 53.2 KB | 26.9 – 94.9 KB |
| `salon_kurulum.jpg` | 141.2 KB | 10.0 – 36.0 KB | 16.2 – 64.4 KB |
| `adim_salon.jpg` | 95.4 KB | 7.2 – 28.8 KB | 10.5 – 45.1 KB |
| `adim_kilit.jpg` | 49.7 KB | 2.9 – 6.8 KB | 4.9 – 13.9 KB |
| `adim_kemer.jpg` | 43.4 KB | 2.8 – 8.9 KB | 4.4 – 16.1 KB |
| `public/og-image.jpg` (1200×630) | generated | — | 85.0 KB (JPEG) |

### 4.4 Responsive Overflow, DOM & Interaction Checks (`qa/qa-report.json`)

- **Horizontal overflow (`scrollWidth <= innerWidth`):** **0 failures** across all **19 routes × 6 widths** (`320, 390, 768, 1024, 1440, 1920 px` = **114 viewport checks**).
- **Console / Page errors:** **0** across all 19 routes.
- **Heading structure:** `h1Count === 1` on all 19 routes.
- **Language switch route mapping:** `langSwitchOk === true` on all 18 bilingual TR/EN routes.
- **Hero light switch:**
  - Initial: `aria-checked="true"`, `data-light-state="on"`, text `"Açık • %80"`
  - After mouse click: `aria-checked="false"`, `data-light-state="off"`, text `"Kapalı"`
  - After keyboard `Space`: `aria-checked="true"`, `data-light-state="on"`, text `"Açık • %80"`
- **`prefers-reduced-motion: reduce`:** Computed `.hero__warm-bg` `transitionDuration` measured as `1e-05s` (`0.01 ms`).
- **Desktop dropdown:** `desktopDropdownOpen: true` (verified visually in `qa/screens/home-tr-1440-menu-open.png`).
- **Mobile drawer:** `open: true`, `bodyLocked: true`, `escapeReturnedFocus: true` (verified visually in `qa/screens/home-tr-390-drawer-open.png`).
- **Products filter:** Lighting -> `1`, Security -> `2`, All -> `5` visible product cards (+ starter pack card).
- **Contact form:** Empty submit flags `4` required fields (`aria-invalid="true"`), valid submit displays `role="status"` success confirmation (`validSubmitSuccessVisible: true`).
- **404 interactive bulb:** `notFoundBulbOn: true` (verified visually in `qa/screens/404-1440-light-on.png`).
- **Screenshots captured:** **61 PNG files** saved under `qa/screens/`.

---

## 5. Known Issues & Unverified Items

- **Front-end Demo Limitations (by brief):** The contact form has no backend; the `Sepete Ekle` button shows a preview toast only; `App Store`, `Google Play`, and social links are placeholder links; testimonials and ratings are fictional sample data.
- **npm 11 Install Script Warning:** `npm install` printed a non-fatal npm 11 warning about unapproved install scripts for `sharp` and `esbuild`; prebuilt Windows x64 binaries worked cleanly for both Astro builds and Sharp image processing without requiring script approval.
- **Items Not Directly Verified:**
  - Physical iOS/Android hardware touch interaction (verified via headless Chrome 390×844 / 768×1024 viewports, mouse, and keyboard events only).
  - Live HTTPS deployment, CDN caching headers, and live search engine / Open Graph crawler previews (tested against local HTTP servers only).
  - Lighthouse was run on the 3 pages specified in the brief (`/`, `/urunler/`, `/nasil-calisir/`); English counterparts and inner detail/contact pages share identical layouts and assets but were not individually audited in Lighthouse.
