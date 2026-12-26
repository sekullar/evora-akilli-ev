import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export const SITE_URL = 'https://evora-akilli-ev.vercel.app';

const ROUTE_PAIRS = [
  ['/', '/en/'],
  ['/urunler/', '/en/products/'],
  ['/urunler/akilli-isik/', '/en/products/akilli-isik/'],
  ['/urunler/akilli-kamera/', '/en/products/akilli-kamera/'],
  ['/urunler/termostat/', '/en/products/termostat/'],
  ['/urunler/akilli-priz/', '/en/products/akilli-priz/'],
  ['/urunler/akilli-kilit/', '/en/products/akilli-kilit/'],
  ['/nasil-calisir/', '/en/how-it-works/'],
  ['/deneme/', '/en/try/'],
  ['/iletisim/', '/en/contact/'],
];

const alternateMap = new Map();
for (const [trPath, enPath] of ROUTE_PAIRS) {
  const trFull = `${SITE_URL}${trPath}`;
  const enFull = `${SITE_URL}${enPath}`;
  const links = [
    { lang: 'tr', url: trFull },
    { lang: 'en', url: enFull },
    { lang: 'x-default', url: trFull },
  ];
  alternateMap.set(trFull, links);
  alternateMap.set(enFull, links);
}

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'always',
  build: {
    inlineStylesheets: 'auto',
  },
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/404/') && !page.endsWith('/404.html'),
      serialize(item) {
        const links = alternateMap.get(item.url);
        if (links) {
          item.links = links;
        }
        return item;
      },
    }),
  ],
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp',
    },
  },
});
