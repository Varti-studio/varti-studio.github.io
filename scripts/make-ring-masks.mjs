/**
 * Graphics and Motion hero: where each glass ring is visible, as an alpha mask for the light that turns round it
 * (`rings` in `data/hero-figures.ts`). Geometry in px of the render shown 1932 wide; the far half of a ring is
 * hidden where it passes behind the sphere.
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const sharp = createRequire(import.meta.url)('sharp');
const SIZE = 1200, k = 1932 / SIZE;
const sphere = { x: 968, y: 951, r: 405 };
const rings = {
  'ring-outer': { x: 967, y: 949, a: 1035, b: 326, angle: -37.2, inner: 0.66 },
  'ring-inner': { x: 978, y: 961, a: 651, b: 209, angle: -12, inner: 0.74 },
};
for (const [name, e] of Object.entries(rings)) {
  const t = (e.angle * Math.PI) / 180, data = Buffer.alloc(SIZE * SIZE * 4);
  for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) {
    let hit = 0;
    for (const [sx, sy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
      const x = (i + sx) * k, y = (j + sy) * k, dx = x - e.x, dy = y - e.y;
      const u = dx * Math.cos(t) + dy * Math.sin(t), v = -dx * Math.sin(t) + dy * Math.cos(t);
      const d = Math.hypot(u / e.a, v / e.b);
      const hidden = v < 0 && Math.hypot(x - sphere.x, y - sphere.y) < sphere.r;
      if (d <= 0.995 && d >= e.inner && !hidden) hit++;
    }
    data[(j * SIZE + i) * 4 + 3] = Math.round((255 * hit) / 4);
  }
  const out = fileURLToPath(new URL(`../src/assets/images/services/graphics-and-motion/${name}-r1.png`, import.meta.url));
  await sharp(data, { raw: { width: SIZE, height: SIZE, channels: 4 } }).png({ compressionLevel: 9 }).toFile(out);
  console.log(name, { x: +((e.x / 1932) * 100).toFixed(3), y: +((e.y / 1932) * 100).toFixed(3), radius: +((e.a / 1932) * 100).toFixed(3), flatten: +(e.b / e.a).toFixed(4) });
}
