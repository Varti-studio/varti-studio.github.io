/**
 * Web Application Design hero: the rod drawn under the end spheres by `split-skewer-figure.mjs` is flat and
 * shows once a sphere leaves the needle. Repaints each hidden stretch from the real rod cross-sections on both
 * sides of it (`body-r3` → `body-r4`).
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const sharp = createRequire(import.meta.url)('sharp');
const path = (name) => fileURLToPath(new URL(`../src/assets/images/services/web-application-design/${name}`, import.meta.url));
const { data, info } = await sharp(path('body-r3.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const out = Buffer.from(data);
const u = [0.617, -0.787], n = [0.787, 0.617];

const sample = (x, y) => {
  const x0 = Math.floor(x), y0 = Math.floor(y), tx = x - x0, ty = y - y0;
  const v = [0, 0, 0, 0];
  for (const [dx, dy, k] of [[0, 0, (1 - tx) * (1 - ty)], [1, 0, tx * (1 - ty)], [0, 1, (1 - tx) * ty], [1, 1, tx * ty]]) {
    const o = ((y0 + dy) * W + x0 + dx) * 4, a = data[o + 3] / 255;
    for (let c = 0; c < 3; c++) v[c] += data[o + c] * a * k;
    v[3] += a * k;
  }
  return v; // premultiplied
};

// Sphere centres and radii, canvas px.
for (const [cx, cy, r] of [[2383, 394, 155], [732, 2501, 110]]) {
  const end = (sign) => {
    const p = [cx + sign * u[0] * (r + 34), cy + sign * u[1] * (r + 34)];
    let sum = 0, moment = 0;
    for (let s = -30; s <= 30; s++) { const a = sample(p[0] + n[0] * s, p[1] + n[1] * s)[3]; sum += a; moment += a * s; }
    const shift = moment / sum;
    return [p[0] + n[0] * shift, p[1] + n[1] * shift];
  };
  const A = end(-1), B = end(1);
  const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const d = [(B[0] - A[0]) / len, (B[1] - A[1]) / len], m = [-d[1], d[0]];
  for (let y = Math.floor(Math.min(A[1], B[1]) - 30); y <= Math.max(A[1], B[1]) + 30; y++) {
    for (let x = Math.floor(Math.min(A[0], B[0]) - 30); x <= Math.max(A[0], B[0]) + 30; x++) {
      const t = (x - A[0]) * d[0] + (y - A[1]) * d[1];
      const s = (x - A[0]) * m[0] + (y - A[1]) * m[1];
      if (t < 0 || t > len || Math.abs(s) > 24) continue;
      const a = sample(A[0] + m[0] * s, A[1] + m[1] * s), b = sample(B[0] + m[0] * s, B[1] + m[1] * s);
      const v = a.map((value, c) => value + (b[c] - value) * (t / len));
      const o = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) out[o + c] = v[3] ? Math.min(255, Math.round(v[c] / v[3])) : 0;
      out[o + 3] = Math.round(255 * v[3]);
    }
  }
}
await sharp(out, { raw: { width: W, height: info.height, channels: 4 } }).png({ compressionLevel: 9 }).toFile(path('body-r4.png'));

// The spheres keep bits of rod where it entered them: each such sector is repainted from its two sides.
for (const name of ['sphere-top', 'sphere-bottom']) {
  const layer = await sharp(path(`${name}-r3.png`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = layer.info;
  const src = layer.data, clean = Buffer.from(src);
  const cx = width / 2, cy = height / 2, R = Math.min(width, height) / 2 - 4;
  const at = (r, a, c) => src[(Math.round(cy + r * Math.sin(a) - 0.5) * width + Math.round(cx + r * Math.cos(a) - 0.5)) * 4 + c];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const o = (y * width + x) * 4;
    const r = Math.hypot(x + 0.5 - cx, y + 0.5 - cy), a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx);
    clean[o + 3] = Math.min(src[o + 3], Math.round(255 * Math.min(1, Math.max(0, R + 1 - r))));
    for (const axis of [-51.9, 128.1].map((v) => (v * Math.PI) / 180)) {
      const off = Math.atan2(Math.sin(a - axis), Math.cos(a - axis)), half = (15 * Math.PI) / 180;
      if (Math.abs(off) > half || r < R * 0.55) continue;
      const t = (off + half) / (2 * half), blend = Math.min(1, (r - R * 0.55) / (R * 0.1));
      const rr = Math.min(r, R - 2);
      for (let c = 0; c < 3; c++) {
        const side = at(rr, axis - half, c) * (1 - t) + at(rr, axis + half, c) * t;
        clean[o + c] = Math.round(src[o + c] * (1 - blend) + side * blend);
      }
    }
  }
  await sharp(clean, { raw: { width, height, channels: 4 } }).png({ compressionLevel: 9 }).toFile(path(`${name}-r4.png`));
}
