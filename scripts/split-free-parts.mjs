/**
 * Layers of the "user experience expertise" hero figure (`ui/HeroFigure.astro`): a white planet with glass rings
 * and two small orange spheres. Cut from `assets/images/services/user-experience-expertise.png` into
 * `assets/images/services/user-experience-expertise/`: the two small spheres are separate pieces floating over the
 * background (alpha components), so they are free parts; planet + rings (translucent, crossing each other and the
 * planet) stay one `body`. Re-run after replacing the render: `node scripts/split-free-parts.mjs`
 * (then bump `REV` here and in `src/data/hero-figures.ts`: the dev server caches `/_image` for a year).
 * Prints the boxes in % of the canvas for `hero-figures.ts`. `sharp` comes with Astro.
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';

const sharp = createRequire(import.meta.url)('sharp');
const dir = new URL('../src/assets/images/services/', import.meta.url);
const SLUG = process.argv[2] ?? 'user-experience-expertise';
const REV = process.argv[3] ?? 'r2';
const PAD = 4;
const raw = (w, h) => ({ raw: { width: w, height: h, channels: 4 } });
const pct = (v, t) => Number(((v / t) * 100).toFixed(4));
const { data, info } = await sharp(fileURLToPath(new URL(`${SLUG}.png`, dir))).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;

const present = new Uint8Array(N);
for (let i = 0; i < N; i++) if (data[i * 4 + 3] > 0) present[i] = 1;
const lab = new Uint8Array(N), comps = [];
for (let s = 0; s < N; s++) {
  if (!present[s] || lab[s]) continue;
  const st = [s], px = [];
  lab[s] = 1;
  while (st.length) {
    const p = st.pop();
    px.push(p);
    const x = p % W, y = (p / W) | 0;
    for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) {
      if (q < 0 || q >= N) continue;
      if (present[q] && !lab[q]) { lab[q] = 1; st.push(q); }
    }
  }
  comps.push(px);
}
comps.sort((a, b) => b.length - a.length);
const parts = comps.slice(1).filter((c) => c.length > 10000);
console.log(SLUG, 'pieces', comps.slice(0, 5).map((c) => c.length), 'free parts', parts.length);
if (parts.length !== 2) throw new Error('expected the planet and two small spheres');

const body = Buffer.from(data);
const out = new URL(`${SLUG}/`, dir);
mkdirSync(out, { recursive: true });
const layers = [];
for (const [k, px] of parts.entries()) {
  const buf = Buffer.alloc(N * 4);
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (const p of px) {
    data.copy(buf, p * 4, p * 4, p * 4 + 4);
    body.fill(0, p * 4, p * 4 + 4);
    const x = p % W, y = (p / W) | 0;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  x0 -= PAD; y0 -= PAD; x1 += PAD; y1 += PAD;
  const name = `sphere-${k + 1}`;
  await sharp(buf, raw(W, H)).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }).png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL(`${name}-${REV}.png`, out)));
  console.log(SLUG, name, { x: pct(x0, W), y: pct(y0, H), width: pct(x1 - x0 + 1, W), px: [x1 - x0 + 1, y1 - y0 + 1] });
  layers.push(buf);
}
await sharp(body, raw(W, H)).png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL(`body-${REV}.png`, out)));
let off = 0;
for (let i = 0; i < N; i++) {
  let v = [0, 0, 0];
  for (const buf of [body, ...layers]) {
    const al = buf[i * 4 + 3] / 255;
    for (let c = 0; c < 3; c++) v[c] = buf[i * 4 + c] * al + v[c] * (1 - al);
  }
  for (let c = 0; c < 3; c++) if (Math.abs(v[c] - (data[i * 4 + c] * data[i * 4 + 3]) / 255) > 8) off++;
}
console.log(SLUG, 'channel values off by >8 at rest:', off);
