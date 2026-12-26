# Evora Web Sitesi

**Canlı site:** https://evora-akilli-ev.vercel.app  
**Depo:** https://github.com/sekullar/evora-akilli-ev

**Evora** (*Welcome Home • Hoş Geldin Eve*) akıllı ev sistemi için onaylı Photoshop arayüz tasarımlarından (masaüstü 1440 px ve mobil 390 px) birebir üretilmiş, Türkçe ve İngilizce iki dilli statik web sitesi.

## Teknoloji Yığını

- **Çatı:** [Astro 5](https://astro.build/) (`output: 'static'`) + TypeScript (strict)
- **Stil:** UI çerçevesi ve Tailwind kullanılmadan saf CSS, tek merkezli tasarım değişkenleri (`src/styles/tokens.css`) ve bileşen kapsamlı stiller
- **Etkileşim:** Küçük, bağımsız vanilla JS `<script>` adacıkları (hero ışık anahtarı, etkileşimli akıllı ev oda simülasyonu `/deneme/`, masaüstü açılır menü, mobil çekmece menü, kategori filtresi, renk/varyant seçici, iletişim formu doğrulaması, kaydırma animasyonları, demo bildirimleri)
- **Görsel Optimizasyonu:** `astro:assets` + `sharp` (AVIF, WebP ve JPEG kaynak kümeleri, sabit en-boy oranları, LCP önceliklendirme)
- **Fontlar:** `@fontsource-variable/plus-jakarta-sans` ve `@fontsource-variable/inter` (yerel barındırma, `latin` + `latin-ext` Türkçe karakter desteği, `font-display: swap`, iki kritik `.woff2` dosyası için `preload`)
- **SEO & GEO:** `@astrojs/sitemap` (eşleştirilmiş `tr` / `en` / `x-default` `hreflang` bağlantıları), kanonik URL’ler, Open Graph / Twitter kartları, JSON-LD (`Organization`, `WebSite`, `BreadcrumbList`, `Product`, `FAQPage`, `ContactPage`), `robots.txt` ve `llms.txt`

## Kurulum ve Çalıştırma

Windows (Node 26, npm 11) veya diğer işletim sistemlerinde:

```bash
npm install
npm run dev      # Geliştirme sunucusu
npm run build    # Statik üretim derlemesi (dist/)
npm run preview  # Derlenmiş dist/ klasörünü yerel önizleme
npm run qa       # Puppeteer ekran görüntüleri, taşma testleri ve mobil Lighthouse denetimi
```

> Not: Windows PowerShell’de betik yürütme ilkesi kısıtlıysa komutları `npm.cmd run build` şeklinde çalıştırabilirsiniz.

## Proje Yapısı

```text
evora-web/
├─ public/
│  ├─ favicon.svg          # Evora nane yeşili ev simgesi
│  ├─ og-image.jpg         # 1200×630 Open Graph paylaşım görseli
│  ├─ robots.txt           # Arama motoru tarama izni ve sitemap konumu
│  └─ llms.txt             # Yapay zekâ dizinleri için site özeti
├─ scripts/
│  ├─ generate-og.mjs      # hero_aile.jpg + logo ile og-image.jpg üretici
│  └─ qa.mjs               # Otomatik ekran görüntüsü, taşma, etkileşim ve Lighthouse QA betiği
├─ src/
│  ├─ assets/              # Projeye kopyalanmış fotoğraflar, room.svg, hotspots.json ve Lucide SVG ikonları
│  ├─ components/          # Header, Footer, LangSwitch, LightSwitchCard, PhoneMock, ProductCard, SimRoom, FaqAccordion, Seo, JsonLd vb.
│  ├─ data/                # products.ts (5 ürün verisi), iconTypes.ts
│  ├─ i18n/                # routes.ts (rota eşleştirme tablosu), tr.ts, en.ts, index.ts
│  ├─ layouts/             # BaseLayout.astro
│  ├─ pages/               # İnce TR (/), EN (/en/) ve 404.astro yönlendirme dosyaları
│  ├─ scripts/             # simulation.ts (yalnızca simülasyon sayfasında yüklenen etkileşim mantığı)
│  ├─ styles/              # tokens.css, global.css
│  └─ views/               # Sayfa bazlı paylaşılan görünümler (HomeView, ProductsView, ProductDetailView, HowItWorksView, SimulationView, ContactView)
├─ astro.config.mjs        # SITE_URL tek kaynak sabiti ve i18n sitemap yapılandırması
├─ PROGRESS.md             # Aşama aşama ilerleme kaydı
└─ RAPOR_AGY.md            # Uygulama ve doğrulama raporu
```

## Çok Dilli Yapı (i18n)

- **Türkçe (varsayılan):** Kök dizin (`/`, `/urunler/`, `/urunler/<slug>/`, `/nasil-calisir/`, `/deneme/`, `/iletisim/`)
- **İngilizce:** `/en/` öneki (`/en/`, `/en/products/`, `/en/products/<slug>/`, `/en/how-it-works/`, `/en/try/`, `/en/contact/`)
- **404 Sayfası:** İki dilli tek sayfa (`/404.html`), etkileşimli ampul anahtarıyla.
- **Rota Eşleştirme:** `TR | EN` dil anahtarı metin değiştirme yerine `src/i18n/routes.ts` tablosunu kullanır; kullanıcıyı diğer dildeki birebir karşılık gelen sayfaya yönlendirir.
- **Dil Tercihi:** Kullanıcı dil anahtarına tıkladığında tercih `localStorage` (`evora_lang`) üzerinde saklanır; SEO’ya zarar verecek otomatik yönlendirme yapılmaz.

## Tasarım Kaynağı

Site, onaylı Photoshop tasarım belgelerinden üretilmiştir:
- Stil rehberi (`03-Stil_Rehberi/stil_rehberi.jpg`)
- Masaüstü arayüzleri 1440 px (`04-Web_Arayuz/web-anasayfa.jpg`, `web-icsayfa1.jpg`, `web-icsayfa2.jpg`) ve katman durumları (`anasayfa-isik-kapali.jpg`, `anasayfa-menu-acik.jpg`, `*-grid.jpg`)
- Mobil ekranlar 390×844 px (`05-Mobil_Arayuz/mobil-ekran1.jpg`, `mobil-ekran2.jpg`, `mobil-ekran3.jpg`)
- Tasarımda yer almayan **İletişim** ve **404** sayfaları aynı stil rehberi değişkenleri ve iç sayfa başlık düzeniyle tasarlanmıştır.

## Örnek Veri ve Demo Özellik Notları

- **İletişim Formu:** Arka uç (backend) bulunmamaktadır. Form yalnızca istemci tarafında doğrulanır ve başarılı gönderimde ön yüz onay mesajı gösterir.
- **Müşteri Yorumları ve Puanlar:** Ana sayfadaki 3 kullanıcı yorumu (Elif K., Murat A., Zeynep T.) ve ürün detay sayfalarındaki yıldız/yorum sayıları tasarım için hazırlanmış kurgusal örnek verilerdir.
- **Sepete Ekle & Mağaza Bağlantıları:** Ürün detayındaki *Sepete Ekle* düğmesi demo bildirim çubuğu (toast) gösterir; gerçek sepet veya ödeme akışı yoktur. Ana sayfadaki *App Store* ve *Google Play* düğmeleri önizleme amaçlı yer tutuculardır.
- **İletişim Bilgileri:** `info@evora.com`, `+90 212 000 00 00` ve `İstanbul, Türkiye` tasarımda kullanılan yer tutucu bilgilerdir.

## Ölçülen Mobil Lighthouse Sonuçları

`npm run qa` betiği ile yerel `dist/` sunucusu üzerinde mobil profilde (headless Chrome) ölçülmüştür:

| Sayfa | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ana Sayfa (`/`) | **99** | **100** | **100** | **100** | 1807 ms | 0 | 5 ms |
| Ürünler (`/urunler/`) | **99** | **100** | **100** | **100** | 1056 ms | 0 | 95 ms |
| Evini Dene (`/deneme/`) | **98** | **100** | **100** | **100** | 1658 ms | 0 | 142 ms |
| Try It (`/en/try/`) | **98** | **100** | **100** | **100** | 1656 ms | 0 | 104 ms |

## Yayınlama (Deploy) Notları

Proje tamamen statik çıktı (`dist/`) üretir ve herhangi bir sunucu gerektirmez.

1. Yayın alan adınız belli olduğunda `astro.config.mjs` içindeki `SITE_URL` sabitini ve `public/robots.txt` içindeki `Sitemap:` satırını güncelleyin (kanonik URL, `hreflang`, JSON-LD ve sitemap otomatik olarak `SITE_URL` üzerinden üretilir).
2. **Vercel / Netlify:** Build komutu `npm run build`, çıktı klasörü `dist`.
3. **GitHub Pages:** Statik `dist/` klasörünü yayınlayın; alt dizin kullanılacaksa `astro.config.mjs` içine `base` ayarını ekleyin.

## Kaynakça ve Lisanslar

- **Fotoğraflar:** Unsplash fotoğrafçıları **Jimmy Dean**, **Sebastian Scholz (Nuki)**, **Spacejoy** ve **Inside Weather** (Unsplash Lisansı).
- **Yazı Tipleri:** **Plus Jakarta Sans** ve **Inter**, SIL Open Font License 1.1 kapsamında [Fontsource](https://fontsource.org/) paketleriyle yerel olarak sunulmaktadır.
- **İkonlar:** **Lucide** çizgi ikonları, ISC Lisansı.

## Kullanılan Yapay Zekâ Araçları

Bu projenin tasarım inceleme, planlama, kodlama ve kalite doğrulama süreçlerinde **Claude Code** ve **Antigravity CLI** kullanılmıştır.
