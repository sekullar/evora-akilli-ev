export type Lang = 'tr' | 'en';

export type PageKey =
  | 'home'
  | 'products'
  | 'productDetail'
  | 'howItWorks'
  | 'simulation'
  | 'contact'
  | 'notFound';

export const SITE_URL = (import.meta.env.SITE ?? 'https://evora-akilli-ev.vercel.app').replace(/\/$/, '');

export const PRODUCT_SLUGS = [
  'akilli-isik',
  'akilli-kamera',
  'termostat',
  'akilli-priz',
  'akilli-kilit',
] as const;

export type ProductSlug = (typeof PRODUCT_SLUGS)[number];

interface RoutePair {
  tr: string;
  en: string;
}

export const ROUTE_TABLE: Record<Exclude<PageKey, 'productDetail' | 'notFound'>, RoutePair> = {
  home: { tr: '/', en: '/en/' },
  products: { tr: '/urunler/', en: '/en/products/' },
  howItWorks: { tr: '/nasil-calisir/', en: '/en/how-it-works/' },
  simulation: { tr: '/deneme/', en: '/en/try/' },
  contact: { tr: '/iletisim/', en: '/en/contact/' },
};

export function getLocalizedPath(page: PageKey, lang: Lang, slug?: ProductSlug): string {
  if (page === 'productDetail' && slug) {
    return lang === 'tr' ? `/urunler/${slug}/` : `/en/products/${slug}/`;
  }
  if (page === 'notFound') {
    return '/404.html';
  }
  return ROUTE_TABLE[page as Exclude<PageKey, 'productDetail' | 'notFound'>][lang];
}

export function getFaqAnchor(lang: Lang): string {
  return lang === 'tr' ? '/nasil-calisir/#sss' : '/en/how-it-works/#faq';
}

export function getAlternateUrl(page: PageKey, targetLang: Lang, slug?: ProductSlug): string {
  if (page === 'notFound') {
    return ROUTE_TABLE.home[targetLang];
  }
  return getLocalizedPath(page, targetLang, slug);
}

export function getAbsoluteUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}
