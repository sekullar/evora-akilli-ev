import type { Lang, ProductSlug } from '../i18n/routes';

export type ProductCategory = 'lighting' | 'security' | 'climate' | 'energy';
export type VisualTheme = 'amber' | 'sky' | 'mint' | 'peach';

export interface ProductColorOption {
  id: string;
  hex: string;
  glow: string;
  label: Record<Lang, string>;
}

export interface ProductVariantOption {
  id: string;
  label: Record<Lang, string>;
}

export interface Product {
  slug: ProductSlug;
  category: ProductCategory;
  theme: VisualTheme;
  icon: 'lightbulb' | 'camera' | 'thermometer' | 'plug' | 'lock';
  priceNumber: number;
  priceFormatted: Record<Lang, string>;
  currency: 'TRY';
  rating: number;
  ratingFormatted: Record<Lang, string>;
  reviewCount: number;
  sku: string;
  name: Record<Lang, string>;
  dropdownSubtitle: Record<Lang, string>;
  homeDescription: Record<Lang, string>;
  cardDescription: Record<Lang, string>;
  detailDescription: Record<Lang, string>;
  featureChips: Record<Lang, string[]>;
  colors?: ProductColorOption[];
  variantLabel?: Record<Lang, string>;
  variants?: ProductVariantOption[];
  highlights: Record<Lang, { title: string; detail: string }[]>;
  relatedSlugs: ProductSlug[];
}

export const PRODUCTS: Product[] = [
  {
    slug: 'akilli-isik',
    category: 'lighting',
    theme: 'amber',
    icon: 'lightbulb',
    priceNumber: 499,
    priceFormatted: { tr: '₺499', en: '₺499' },
    currency: 'TRY',
    rating: 4.8,
    ratingFormatted: { tr: '4,8', en: '4.8' },
    reviewCount: 126,
    sku: 'EVR-LGT-01',
    name: {
      tr: 'Akıllı Işık',
      en: 'Smart Light',
    },
    dropdownSubtitle: {
      tr: 'Sahneler ve zamanlayıcı',
      en: 'Scenes and scheduling',
    },
    homeDescription: {
      tr: 'Sahnelerle ışığı tek dokunuşla değiştir.',
      en: 'Change the mood with one-tap scenes.',
    },
    cardDescription: {
      tr: 'Renk ve parlaklığı uygulamadan ayarla, sahneler oluştur.',
      en: 'Adjust color and brightness from the app and build custom scenes.',
    },
    detailDescription: {
      tr: 'Renk ve parlaklığı uygulamadan ayarla, “Hoş Geldin” sahnesiyle eve girerken ışıklar kendi yansın.',
      en: 'Tune warmth, color, and brightness from the app so the lights greet you automatically with the “Welcome Home” scene.',
    },
    featureChips: {
      tr: ['16M renk', 'Zamanlayıcı', 'Ses komutu'],
      en: ['16M colors', 'Scheduler', 'Voice control'],
    },
    colors: [
      { id: 'warm-white', hex: '#FFB547', glow: 'rgba(255, 181, 71, 0.55)', label: { tr: 'Sıcak Beyaz', en: 'Warm White' } },
      { id: 'daylight', hex: '#FFFFFF', glow: 'rgba(218, 232, 248, 0.72)', label: { tr: 'Gün Işığı', en: 'Daylight' } },
      { id: 'mint-calm', hex: '#3DBE9A', glow: 'rgba(61, 190, 154, 0.45)', label: { tr: 'Nane Huzur', en: 'Mint Calm' } },
      { id: 'sky-focus', hex: '#4A90D9', glow: 'rgba(74, 144, 217, 0.48)', label: { tr: 'Gök Odak', en: 'Sky Focus' } },
      { id: 'sunset-rose', hex: '#E57A7A', glow: 'rgba(229, 122, 122, 0.48)', label: { tr: 'Gün Batımı', en: 'Sunset Rose' } },
    ],
    highlights: {
      tr: [
        { title: 'E27 standart duy', detail: 'Mevcut avize ve lambalara saniyeler içinde takılır.' },
        { title: '806 lümen parlaklık', detail: 'Okuma, film ve akşam dinlenmesi için kademesiz kısma.' },
        { title: 'A+ enerji verimliliği', detail: '9W LED tüketimi ile 60W klasik ampul performansı.' },
      ],
      en: [
        { title: 'Standard E27 socket', detail: 'Twists into your existing lamps and ceiling fixtures in seconds.' },
        { title: '806 lumen output', detail: 'Smooth dimming for reading, movie nights, and evening wind-down.' },
        { title: 'Low energy draw', detail: '9W LED power delivering the brightness of a classic 60W bulb.' },
      ],
    },
    relatedSlugs: ['akilli-priz', 'termostat', 'akilli-kilit'],
  },
  {
    slug: 'akilli-kamera',
    category: 'security',
    theme: 'sky',
    icon: 'camera',
    priceNumber: 1299,
    priceFormatted: { tr: '₺1.299', en: '₺1,299' },
    currency: 'TRY',
    rating: 4.9,
    ratingFormatted: { tr: '4,9', en: '4.9' },
    reviewCount: 94,
    sku: 'EVR-CAM-02',
    name: {
      tr: 'Akıllı Kamera',
      en: 'Smart Camera',
    },
    dropdownSubtitle: {
      tr: 'Canlı izleme, hareket bildirimi',
      en: 'Live view, motion alerts',
    },
    homeDescription: {
      tr: 'Evini her yerden canlı izle.',
      en: 'Check in live from anywhere.',
    },
    cardDescription: {
      tr: '2K görüntü, gece görüşü ve anında hareket bildirimi.',
      en: '2K video, night vision, and instant motion notifications.',
    },
    detailDescription: {
      tr: 'Geniş açılı 2K lens, kızılötesi gece görüşü ve çift yönlü ses ile evini dilediğin yerden güvenle takip et.',
      en: 'Keep an eye on home from anywhere with a wide-angle 2K lens, infrared night vision, and clear two-way audio.',
    },
    featureChips: {
      tr: ['2K HDR', 'Gece görüşü', 'Çift yönlü ses'],
      en: ['2K HDR', 'Night vision', 'Two-way audio'],
    },
    variantLabel: { tr: 'Montaj Tipi', en: 'Mount Style' },
    variants: [
      { id: 'desk', label: { tr: 'Masaüstü Stant', en: 'Tabletop Stand' } },
      { id: 'wall', label: { tr: 'Duvar Aparatı', en: 'Wall Mount' } },
      { id: 'magnetic', label: { tr: 'Manyetik Taban', en: 'Magnetic Base' } },
    ],
    highlights: {
      tr: [
        { title: '130° geniş görüş', detail: 'Tek noktadan tüm salonu veya antreyi net biçimde kapsar.' },
        { title: 'Gizlilik perdesi', detail: 'Evde olduğunda tek dokunuşla lensi fiziksel olarak kapatır.' },
        { title: 'Uçtan uca şifreleme', detail: 'Görüntüler yalnızca senin yetkilendirdiğin cihazlarda açılır.' },
      ],
      en: [
        { title: '130° wide field of view', detail: 'Covers an entire living room or entryway from one spot.' },
        { title: 'Privacy shutter', detail: 'Physically covers the lens with a single tap when you are home.' },
        { title: 'End-to-end encryption', detail: 'Streams and clips stay private on your authorized devices only.' },
      ],
    },
    relatedSlugs: ['akilli-kilit', 'akilli-isik', 'akilli-priz'],
  },
  {
    slug: 'termostat',
    category: 'climate',
    theme: 'mint',
    icon: 'thermometer',
    priceNumber: 1499,
    priceFormatted: { tr: '₺1.499', en: '₺1,499' },
    currency: 'TRY',
    rating: 4.8,
    ratingFormatted: { tr: '4,8', en: '4.8' },
    reviewCount: 83,
    sku: 'EVR-THM-03',
    name: {
      tr: 'Termostat',
      en: 'Smart Thermostat',
    },
    dropdownSubtitle: {
      tr: 'Eve gelmeden ısıt',
      en: 'Pre-heat before arrival',
    },
    homeDescription: {
      tr: 'Eve gelmeden ısıt, tasarruf et.',
      en: 'Warm up before arrival and save energy.',
    },
    cardDescription: {
      tr: 'Eve gelmeden ısıt, programla ve tasarruf et.',
      en: 'Schedule comfort, pre-heat remotely, and lower utility bills.',
    },
    detailDescription: {
      tr: 'Oda sıcaklığını hassas sensörlerle dengeler, haftalık programlarla enerji faturanı %20’ye kadar düşürür.',
      en: 'Balances room temperature with precision sensors and smart schedules to help cut heating bills by up to 20%.',
    },
    featureChips: {
      tr: ['%20 tasarruf', 'Haftalık program', 'Konum algılama'],
      en: ['Up to 20% savings', 'Weekly schedule', 'Arrival sensing'],
    },
    variantLabel: { tr: 'Bağlantı', en: 'Connection' },
    variants: [
      { id: 'wireless', label: { tr: 'Kablosuz Alıcı', en: 'Wireless Relay' } },
      { id: 'wired', label: { tr: 'Duvar Bağlantılı', en: 'Wired Wall Unit' } },
    ],
    highlights: {
      tr: [
        { title: 'Kombi uyumlu', detail: 'Türkiye’deki yaygın yoğuşmalı ve standart kombilerle çalışır.' },
        { title: '0,1°C hassasiyet', detail: 'Ani sıcaklık dalgalanmalarını önleyerek dengeli konfor sağlar.' },
        { title: 'Açık pencere algılama', detail: 'Ani ısı düşüşünde ısıtmayı duraklatıp boşa tüketimi engeller.' },
      ],
      en: [
        { title: 'Broad boiler support', detail: 'Compatible with standard and condensing combi boilers.' },
        { title: '0.1°C precision', detail: 'Prevents temperature swings for steady day-and-night comfort.' },
        { title: 'Open-window detection', detail: 'Pauses heating during sudden drafts to avoid wasted energy.' },
      ],
    },
    relatedSlugs: ['akilli-priz', 'akilli-isik', 'akilli-kamera'],
  },
  {
    slug: 'akilli-priz',
    category: 'energy',
    theme: 'peach',
    icon: 'plug',
    priceNumber: 349,
    priceFormatted: { tr: '₺349', en: '₺349' },
    currency: 'TRY',
    rating: 4.7,
    ratingFormatted: { tr: '4,7', en: '4.7' },
    reviewCount: 152,
    sku: 'EVR-PLG-04',
    name: {
      tr: 'Akıllı Priz',
      en: 'Smart Plug',
    },
    dropdownSubtitle: {
      tr: 'Uzaktan aç / kapat',
      en: 'Remote power & timers',
    },
    homeDescription: {
      tr: 'Cihazları uzaktan aç, kapat, zamanla.',
      en: 'Switch and schedule any appliance remotely.',
    },
    cardDescription: {
      tr: 'Her cihazı uzaktan aç, kapat ve zamanla.',
      en: 'Turn everyday appliances on, off, and on a schedule.',
    },
    detailDescription: {
      tr: 'Kahve makinesinden lambadere kadar tüm ev aletlerini akıllı hale getir; anlık elektrik tüketimini uygulamadan izle.',
      en: 'Make coffee makers, floor lamps, and everyday appliances smart while tracking live energy usage right in the app.',
    },
    featureChips: {
      tr: ['Enerji ölçümü', 'Zamanlayıcı', '16A güvenlik'],
      en: ['Energy meter', 'Auto timer', '16A protection'],
    },
    variantLabel: { tr: 'Paket Seçimi', en: 'Pack Size' },
    variants: [
      { id: 'single', label: { tr: 'Tekli Paket', en: 'Single Pack' } },
      { id: 'duo', label: { tr: 'İkili Paket', en: '2-Pack Set' } },
    ],
    highlights: {
      tr: [
        { title: 'Kompakt gövde', detail: 'Yanındaki priz yuvasını kapatmayan ince tasarım.' },
        { title: 'Aşırı akım koruması', detail: 'Yüksek akım veya ısınma durumunda gücü otomatik keser.' },
        { title: 'Anlık tüketim grafiği', detail: 'Hangi cihazın ne kadar elektrik harcadığını gün gün gösterir.' },
      ],
      en: [
        { title: 'Compact profile', detail: 'Slim body leaves neighboring wall sockets unobstructed.' },
        { title: 'Overload protection', detail: 'Automatically cuts power during surges or overheating.' },
        { title: 'Live usage chart', detail: 'See daily consumption per appliance to spot standby waste.' },
      ],
    },
    relatedSlugs: ['akilli-isik', 'termostat', 'akilli-kilit'],
  },
  {
    slug: 'akilli-kilit',
    category: 'security',
    theme: 'sky',
    icon: 'lock',
    priceNumber: 1899,
    priceFormatted: { tr: '₺1.899', en: '₺1,899' },
    currency: 'TRY',
    rating: 4.9,
    ratingFormatted: { tr: '4,9', en: '4.9' },
    reviewCount: 78,
    sku: 'EVR-LCK-05',
    name: {
      tr: 'Akıllı Kilit',
      en: 'Smart Lock',
    },
    dropdownSubtitle: {
      tr: 'Telefonla kapıyı aç',
      en: 'Keyless phone entry',
    },
    homeDescription: {
      tr: 'Telefonunla kapıyı aç, misafire geçici anahtar ver.',
      en: 'Unlock with your phone and share guest keys.',
    },
    cardDescription: {
      tr: 'Telefonunla aç, misafire geçici anahtar ver.',
      en: 'Unlock from your phone and send time-limited guest access.',
    },
    detailDescription: {
      tr: 'Kapının iç tarafına delme işlemi olmadan takılır. Telefonla otomatik kilit açma, giriş geçmişi ve misafir anahtarları sunar.',
      en: 'Mounts to the inside of your door with zero drilling. Includes auto-unlock, entry logs, and temporary guest keys.',
    },
    featureChips: {
      tr: ['Aletsiz montaj', 'Misafir anahtarı', 'Otomatik kilit'],
      en: ['No-drill install', 'Guest keys', 'Auto-lock'],
    },
    variantLabel: { tr: 'Kapı Silindiri', en: 'Cylinder Fit' },
    variants: [
      { id: 'euro', label: { tr: 'Standart Euro', en: 'Standard Euro' } },
      { id: 'knob', label: { tr: 'Topuzlu Silindir', en: 'Thumb-turn Fit' } },
    ],
    highlights: {
      tr: [
        { title: 'Mevcut anahtar korunur', detail: 'Dışarıdan görünmez; acil durumda fiziksel anahtarın çalışmaya devam eder.' },
        { title: 'Süreli erişim kodları', detail: 'Aile, temizlik veya misafir için belirli gün/saat yetkisi tanımla.' },
        { title: 'Giriş-çıkış bildirimleri', detail: 'Kapı açıldığında veya kilitlendiğinde telefonuna anında bildirim gelir.' },
      ],
      en: [
        { title: 'Keep your existing key', detail: 'Invisible from outside while keeping your physical key functional.' },
        { title: 'Scheduled guest access', detail: 'Grant time-bound entry for family, guests, or deliveries.' },
        { title: 'Instant entry alerts', detail: 'Get notified the moment your door locks or unlocks.' },
      ],
    },
    relatedSlugs: ['akilli-kamera', 'akilli-isik', 'termostat'],
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getRelatedProducts(product: Product): Product[] {
  return product.relatedSlugs
    .map((slug) => getProductBySlug(slug))
    .filter((item): item is Product => Boolean(item));
}
