// Website Design hero: the orange core as a round layer that can turn in place, and the thin ring
// that crosses it as a still layer above. Usage: node scripts/split-core-spin.mjs
import sharp from 'sharp';

const DIR = 'src/assets/images/services/website-design-services';
const { data, info } = await sharp(`${DIR}.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const C = { x: 1093, y: 1058, r: 276 };

const px = (x, y, k) => {
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  const at = (i, j) => data[(j * W + i) * 4 + k];
  return (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) + (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy;
};

// The ring's centre line: two rough points (from the render), refined column by column as the
// place that differs most from the colour on both sides, then a quadratic fit.
const rough = { x0: 953, y0: 1283, x1: 1346, y1: 939 };
const slope = (rough.y1 - rough.y0) / (rough.x1 - rough.x0);
let pts = [];
for (let x = C.x - C.r + 20; x < C.x + C.r - 20; x += 2) {
  const guess = rough.y0 + slope * (x - rough.x0);
  if (Math.hypot(x - C.x, guess - C.y) > C.r - 20) continue;
  const score = [];
  for (let y = Math.round(guess) - 30; y <= guess + 30; y++) {
    let s = 0;
    for (let k = 0; k < 3; k++) s += Math.abs(px(x, y, k) - (px(x, y - 16, k) + px(x, y + 16, k)) / 2);
    score.push([y, s]);
  }
  const max = Math.max(...score.map((v) => v[1]));
  const strong = score.filter((v) => v[1] > max / 2);
  if (max > 25) pts.push([x, strong.reduce((a, v) => a + v[0] * v[1], 0) / strong.reduce((a, v) => a + v[1], 0)]);
}
const fit = (p) => {
  const m = [0, 1, 2].map((i) => [0, 1, 2].map((j) => p.reduce((a, [x]) => a + ((x - C.x) / 300) ** (i + j), 0)));
  const v = [0, 1, 2].map((i) => p.reduce((a, [x, y]) => a + y * ((x - C.x) / 300) ** i, 0));
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      if (i !== j) {
        const f = m[j][i] / m[i][i];
        m[j] = m[j].map((q, k) => q - f * m[i][k]);
        v[j] -= f * v[i];
      }
  const c = v.map((q, i) => q / m[i][i]);
  return (x) => c[0] + c[1] * ((x - C.x) / 300) + c[2] * ((x - C.x) / 300) ** 2;
};
let line = fit(pts);
for (const tol of [8, 4, 2.5]) {
  pts = pts.filter(([x, y]) => Math.abs(y - line(x)) < tol);
  line = fit(pts);
}
console.log('ring points', pts.length, 'at centre', line(C.x).toFixed(1));

const clamp = (v) => Math.min(1, Math.max(0, v));
const x0 = C.x - C.r - 4, y0 = C.y - C.r - 4, size = C.r * 2 + 8;
const core = Buffer.alloc(size * size * 4);
const ring = Buffer.alloc(size * size * 4);
for (let j = 0; j < size; j++) {
  for (let i = 0; i < size; i++) {
    const x = x0 + i, y = y0 + j, o = (j * size + i) * 4;
    const m = (line(x + 1) - line(x - 1)) / 2;
    const n = Math.hypot(1, m);
    const d = (y - line(x)) / n; // signed distance to the ring's centre line
    const out = Math.hypot(x - C.x, y - C.y) - C.r;
    for (let k = 0; k < 3; k++) {
      let v = data[(y * W + x) * 4 + k];
      if (Math.abs(d) < 11) {
        // rebuild the sphere under the ring from both sides of it, along the normal
        const nx = -m / n, ny = 1 / n, t = (d + 12) / 24;
        v = px(x + nx * (-12 - d), y + ny * (-12 - d), k) * (1 - t) + px(x + nx * (12 - d), y + ny * (12 - d), k) * t;
      }
      core[o + k] = Math.round(v);
      ring[o + k] = data[(y * W + x) * 4 + k];
    }
    // Only the clean inside turns, fading out before the rim: the outline and the shadow along it stay
    // still in the body (turning them left a dark notch).
    core[o + 3] = Math.round(255 * clamp((-out - 16) / 30));
    ring[o + 3] = Math.round(255 * clamp((7 - Math.abs(d)) / 1.5) * clamp(3 - out));
  }
}
for (const [name, buf] of [['core', core], ['core-ring', ring]]) {
  await sharp(buf, { raw: { width: size, height: size, channels: 4 } }).png().toFile(`${DIR}/${name}-r3.png`);
}
const pc = (v) => +((v / W) * 100).toFixed(4);
console.log({ x: pc(x0), y: pc(y0), width: pc(size) });
