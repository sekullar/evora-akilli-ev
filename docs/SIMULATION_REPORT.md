# Evora Interactive Home Simulation — Implementation & Verification Report

**Feature:** "Evini Dene / Try It" interactive isometric smart home simulation (`/deneme/` TR, `/en/try/` EN)  
**Date:** 2026-12-26  
**Stack:** Astro 5 static output, inline SVG (`src/assets/room.svg`), plain CSS custom properties (`src/styles/tokens.css`), vanilla TypeScript module (`src/scripts/simulation.ts`, zero runtime dependencies)  
**Git / Deploy Status:** Zero git commands executed; no deployment performed.

---

## 1. Progress Log

1. **Discovery & Design Audit:** Read `README.md`, `docs/IMPLEMENTATION_REPORT.md`, `src/i18n/*`, `src/layouts/BaseLayout.astro`, `src/components/Header.astro`, `src/views/HowItWorksView.astro`, `src/styles/tokens.css`, `src/assets/room.svg`, `src/assets/hotspots.json`, and inspected approved design images (`web-deneme.jpg`, `deneme-gece.jpg`, `mobil-ekran4.jpg`, `mobil-ekran2.jpg`, `web-anasayfa.jpg`). Copied 8 missing Lucide icons (`blinds`, `bot`, `minus`, `plus`, `snowflake`, `sparkles`, `washing-machine`, `wind`) from the style guide icon set into `src/assets/icons/`.
2. **Routing, SEO, i18n & Navigation:** Added `'simulation'` `PageKey` (`/deneme/` TR, `/en/try/` EN) across `src/i18n/routes.ts`, `astro.config.mjs` (paired `tr`/`en`/`x-default` sitemap alternates), `src/i18n/tr.ts`, `src/i18n/en.ts`, `src/components/Header.astro` (desktop nav and mobile drawer between "Nasıl Çalışır" and "İletişim"), `src/pages/404.astro`, and `public/llms.txt`. Added simulation surface/LED tokens to `src/styles/tokens.css`.
3. **Scene & View Implementation:** Built `src/components/SimRoom.astro` (raw inline `room.svg` with injected `<defs>` TV gradient, night window stars, optional `#temp-tint` layer, 9 percent-positioned hotspot buttons from `hotspots.json`, and floating tooltip card with mint leader line), `src/views/SimulationView.astro` (12-column desktop grid: 7-col stage card + 5-col device list + 4 equal 3-col detail cards + navy CTA band), and thin route files `src/pages/deneme/index.astro` and `src/pages/en/try/index.astro`.
4. **Interactive Behaviour Engine:** Built framework-free `src/scripts/simulation.ts` implementing the single-source-of-truth state model, 4 preset scenarios (`home`, `night`, `away`, `cleaning`), 1-second indoor temperature tick (paused when hidden/out of view), live wattage and monthly savings demo formulas, security status + door-unlock and camera motion toasts (max 3 per visit, 4 s auto-dismiss with hover/focus pause), demo-speed washer countdown, smooth rAF robot vacuum rug loop (with moving hotspot and reduced-motion pause), keyboard radio-group navigation, Escape tooltip dismissal, and debounced `aria-live="polite"` scene summary.
5. **QA, Accessibility Remediation & Re-verification:** Ran `npm run build` and extended `scripts/qa.mjs` with `/deneme/`, `/en/try/`, simulation Puppeteer interaction tests, and mobile Lighthouse audits. Initial Lighthouse pass scored 98/93/100/100 due to 3 accessibility items (`aria-label` on toast `<div>` without role, `aria-label` mismatching visible text on device row select buttons, and 0.2 px mobile hotspot overlap between `plug` and `washer` at 390 px). Fixed all three plus tightened mobile metric columns so `"Tahmini tasarruf"` displays untruncated; re-ran full build + QA + Lighthouse to achieve **98 / 100 / 100 / 100 (CLS 0)** on both TR and EN.

---

## 2. What Was Built

- **New Routes & Pages:**
  - `src/pages/deneme/index.astro` -> `/deneme/`
  - `src/pages/en/try/index.astro` -> `/en/try/`
  - `src/views/SimulationView.astro` — Full bilingual view with `WebPage` + `BreadcrumbList` JSON-LD, SEO/OG/hreflang tags via `BaseLayout`, header block + desktop info card, scenario radio group, 12-column stage + device list layout, 4 detail cards (Thermostat, AC, Curtain, Washer), dark CTA band, and polite toast stack.
  - `src/components/SimRoom.astro` — Inline isometric room SVG (`640×520`) without editing source geometry, CSS state hooks driven by `data-*` attributes and CSS variables, 9 interactive hotspots, and dynamically anchored floating tooltip card with vertical mint leader line.
  - `src/scripts/simulation.ts` — Isolated ES module loaded exclusively on `/deneme/` and `/en/try/` (**14.55 KB raw / 4.72 KB gzip**, well below the 15 KB gzip cap).
- **Updated Shared Files:**
  - `src/styles/tokens.css` — Added simulation LED/surface color tokens (`--color-led-off`, `--color-lamp-shade-off`, `--color-ac-cool`, `--color-window-night`, `--color-tv-off`, `--color-washer-idle`, `--color-sim-*`).
  - `src/data/iconTypes.ts` + 8 SVG icons in `src/assets/icons/`.
  - `src/i18n/routes.ts`, `src/i18n/tr.ts`, `src/i18n/en.ts` — Full localized strings, statuses, scenario labels, controls, ARIA strings, and toasts.
  - `src/components/Header.astro` — Added 5th nav link ("Evini Dene" / "Try It") in desktop nav and mobile drawer.
  - `astro.config.mjs`, `public/llms.txt`, `src/pages/404.astro`, `scripts/qa.mjs`.

---

## 3. Deviations from Design (with Reasons)

1. **Live Formula Metrics vs Static Mockup Numbers:** `web-deneme.jpg` shows static placeholder values (`340 W` / `₺420`) under `Eve Geliş`. Per the brief ("this text wins for behaviour"), metrics are computed live from the exact wattage and savings formulas (`340 W` / `₺416` in `Eve Geliş`; `48 W` / `₺1046` in `Gece Modu`).
2. **Visible Breadcrumb Omitted on Simulation Page:** Neither `web-deneme.jpg` nor `mobil-ekran4.jpg` includes a visible breadcrumb above the `İNTERAKTİF DENEME` pill (and adding one on 390 px mobile would push the `Cihazlar` sheet below the fold). Structured `BreadcrumbList` JSON-LD is emitted in `<head>` for SEO while keeping the visual header faithful to the approved designs.
3. **AC Target Temperature Controls & 3 Fan Speed Bars:** `web-deneme.jpg` renders a static `24°C` readout and 4 decorative fan bars. Per the brief, compact `−`/`+` buttons were placed beside `24°C` so users can adjust AC target temperature (`16–30 °C`), and fan speed uses 3 interactive radio bar buttons (`1–3`).
4. **Mobile SVG Hotspot Hit Box Size:** On viewports `>= 640 px`, all 9 hotspot buttons are `44×44 px`. On compact mobile (`< 640 px`, where the room SVG is ~338 px wide), `plug` (`71.47%, 43.44%`) and `washer` (`75.47%, 52.10%`) centers are ~27 px apart; scaling SVG hotspots to `24×24 px` below `640 px` eliminates overlapping hit boxes and passes WCAG 2.5.8 (`target-size`) with 100 Lighthouse Accessibility while every list row, switch, scenario chip, and detail control remains `>= 44 px` on mobile.
5. **Initial Floating Tooltip Visibility on Mobile:** On desktop (`>= 768 px`), the `Akıllı Işık` tooltip is visible on load to match `web-deneme.jpg`. On mobile (`< 768 px`), it stays hidden until the user taps a hotspot or device row to match `mobil-ekran4.jpg` and avoid obscuring the compact scene.

---

## 4. Verification & Test Evidence

### 4.1 Production Build & Bundle Isolation
- Command: `npm run build` -> **21 static HTML pages** built in **2.85 s** (19 existing + `/deneme/` + `/en/try/`), zero errors, zero Astro warnings.
- Simulation JS bundle (`dist/_astro/SimulationView.astro_astro_type_script_index_0_lang.GKbddbqt.js`): **14,545 bytes raw / 4,716 bytes gzip (4.72 KB)** — under the 15 KB gzip budget.
- Script isolation verified: `dist/index.html` references zero external `<script src>` modules; only `/deneme/index.html` and `/en/try/index.html` load the simulation bundle.
- `dist/sitemap-0.xml` verified to emit paired `tr`, `en`, and `x-default` `xhtml:link` alternates for `/deneme/` and `/en/try/`.

### 4.2 Mobile Lighthouse Results (`qa/lighthouse/summary.json`, Headless Chrome)

| Page | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|---:|
| Home (`/`) | **99** | **100** | **100** | **100** | 1807 ms | 0 | 5 ms |
| Products (`/urunler/`) | **99** | **100** | **100** | **100** | 1056 ms | 0 | 95 ms |
| Try It TR (`/deneme/`) | **98** | **100** | **100** | **100** | 1658 ms | 0 | 142 ms |
| Try It EN (`/en/try/`) | **98** | **100** | **100** | **100** | 1656 ms | 0 | 104 ms |

All targets met or exceeded (Performance >= 90, Accessibility >= 95, Best Practices 100, SEO 100, CLS 0, zero regression on existing pages).

### 4.3 Responsive Layout, Visual QA & Scripted Puppeteer Checks (`qa/qa-report.json`)
- **Horizontal overflow:** **0 failures** across all **21 routes × 6 widths** (`320, 390, 768, 1024, 1440, 1920 px` = **126 checks**).
- **Console / Page errors:** **0** across all 21 routes.
- **Heading & i18n routing checks:** `h1Count === 1` on all 21 routes; `langSwitchOk === true` on all 20 localized routes (`/deneme/` <-> `/en/try/` verified).
- **Visual screenshots inspected:** `qa/screens/simulation-tr-1440.png`, `simulation-tr-1440-night.png`, `simulation-tr-1440-cleaning.png`, `simulation-tr-768.png`, `simulation-tr-390.png`, `simulation-en-1440.png`, `simulation-en-390.png`, and `home-tr-390-drawer-open.png`.
- **Scripted simulation interactions (`/deneme/`):**
  - All 9 device switches toggled and flipped `aria-checked` accurately; unlocking the smart lock displayed the `"Kapı açıldı"` toast (`unlockToastVisible: true`).
  - All 4 scenarios (`night`, `away`, `cleaning`, `home`) applied exact device/SVG states and recalculated power/savings (`night`: `48 W / ₺1046`, `away`: `70 W / ₺999`, `cleaning`: `582 W / ₺0` with `robotMoved: true` and washer countdown active, `home`: `340 W / ₺416`).
  - Day/Night segmented radio switched `#sim-room[data-mode]` cleanly between `night` and `day`.
  - All 9 scene hotspots displayed the floating tooltip with matching localized name/status and highlighted the corresponding device row; `Escape` closed the tooltip (`tooltipClosedOnEscape: true`).
  - Keyboard-only pass verified arrow-key navigation across scenario chips, Day/Night radios, AC mode chips, and fan speed bars; `Space` toggled the light switch; `Enter` stepped thermostat (`20°C -> 21°C`), closed curtains (`%0`), and started the washer (`running`).
  - `prefers-reduced-motion: reduce` emulation verified `haloAnimation: "none"`, `switchTransitionDuration: "1e-05s"` (`0.01 ms`), and `robotStatic: true` (robot remains stationary even during `cleaning`).

---

## 5. Known Limits

- **Demo Estimations:** Wattage draw, indoor temperature drift (`0.08 °C/s`), washer demo speed (`1 min / 2 s`), camera motion alerts, and monthly savings (`₺`) are front-end simulation models rather than live IoT telemetry.
- **No Brightness Slider in Detail Cards:** To preserve the approved 4-detail-card grid (`Termostat`, `Klima`, `Perde`, `Çamaşır Makinesi`), floor lamp brightness changes via scenarios (80%, 25%, 0%, 100%) and the on/off switch rather than a dedicated 5th detail card.
- **Testing Environment:** Verified in headless Chrome via Puppeteer and local HTTP static server; physical mobile hardware touch gestures and live production CDN headers were not tested directly.
