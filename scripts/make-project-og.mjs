/**
 * Social images of the case studies (block P4): 1200×630 crops of the project covers →
 * `src/assets/images/projects/og/<slug>.jpg`. Re-run after replacing a cover: `node scripts/make-project-og.mjs`.
 * `top` = where the 1200:630 band starts, as a share of the square cover's height (0 … 0.475);
 * chosen per cover so the project name in the artwork is not cut (a centre crop cuts most of them).
 * Sources: the 1616² Home covers where they exist (same artwork), else the ~920² list covers
 * (slightly upscaled, 1.3×). `sharp` comes with Astro, no extra dependency.
 */
import { createRequire } from 'node:module';

const sharp = createRequire(import.meta.url)('sharp');
const dir = new URL('../src/assets/images/projects/', import.meta.url);
const file = (path) => decodeURIComponent(new URL(path, dir).pathname).replace(/^\/([A-Za-z]:)/, '$1');

const CROPS = {
  'neobank-2': { src: 'neobank.jpg', top: 0.19 },
  healhub: { src: 'healhub.jpg', top: 0.03 },
  coinex: { src: 'list/coinex.jpg', top: 0 },
  'design-system': { src: 'list/design-system.jpg', top: 0.05 },
  'pitch-decks': { src: 'list/pitch-decks.jpg', top: 0.12 },
  brandbook: { src: 'list/brandbook.jpg', top: 0.2 },
  'logofolio-2': { src: 'list/logofolio-2.jpg', top: 0.265 },
  bookish: { src: 'bookish.jpg', top: 0.05 },
  'watch-store-2': { src: 'watch-store.jpg', top: 0.06 },
  clareo: { src: 'list/clareo.jpg', top: 0.04 },
};

for (const [slug, { src, top }] of Object.entries(CROPS)) {
  const { width, height } = await sharp(file(src)).metadata();
  const band = Math.round((width * 630) / 1200);
  await sharp(file(src))
    .extract({ left: 0, top: Math.round(height * top), width, height: band })
    .resize(1200, 630, { kernel: 'lanczos3' })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(file(`og/${slug}.jpg`));
  console.log(`og/${slug}.jpg  <- ${src} (${width}x${height}, band top ${top})`);
}
