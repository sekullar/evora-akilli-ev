import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const heroSrc = path.join(root, 'src', 'assets', 'images', 'hero_aile.jpg');
const outPath = path.join(root, 'public', 'og-image.jpg');

// Clean, non-text-heavy overlay: subtle dark-to-warm scrim on left + Evora mint house mark & wordmark
const overlaySvg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="scrim" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#16222F" stop-opacity="0.72" />
      <stop offset="48%" stop-color="#16222F" stop-opacity="0.28" />
      <stop offset="100%" stop-color="#FFB547" stop-opacity="0.14" />
    </linearGradient>
    <radialGradient id="amberGlow" cx="85%" cy="22%" r="48%">
      <stop offset="0%" stop-color="#FFD9A0" stop-opacity="0.45" />
      <stop offset="100%" stop-color="#FFD9A0" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#scrim)" />
  <rect width="1200" height="630" fill="url(#amberGlow)" />

  <!-- Subtle frosted brand badge bottom-left -->
  <g transform="translate(64, 464)">
    <rect width="318" height="102" rx="22" fill="#FFFFFF" fill-opacity="0.94" />
    <rect x="20" y="21" width="60" height="60" rx="16" fill="#3DBE9A" />
    <g transform="translate(33, 34) scale(1.42)" fill="none" stroke="#1B2A3A" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
      <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </g>
    <text x="98" y="60" font-family="Segoe UI, Arial, sans-serif" font-size="36" font-weight="800" fill="#1B2A3A" letter-spacing="-0.8">Evora</text>
    <text x="98" y="82" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="600" fill="#5A6B7D">Welcome Home • Hoş Geldin Eve</text>
  </g>
</svg>
`;

await sharp(heroSrc)
  .resize(1200, 630, { fit: 'cover', position: 'center' })
  .composite([{ input: Buffer.from(overlaySvg), top: 0, left: 0 }])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile(outPath);

console.log('Generated public/og-image.jpg (1200x630)');
