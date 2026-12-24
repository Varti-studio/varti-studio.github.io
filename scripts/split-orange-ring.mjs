/**
 * User Experience Expertise hero: cuts the orange ring off `body-r2` so it can move.
 * `body-r3` (ring painted out), `ring-r1` (its hidden ends behind the upper dome drawn in) and `cover-r1`
 * (the dome next to the two junctions, drawn above the ring so it still passes behind).
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const sharp = createRequire(import.meta.url)('sharp');
const path = (name) => fileURLToPath(new URL(`../src/assets/images/services/user-experience-expertise/${name}`, import.meta.url));
const { data, info } = await sharp(path('body-r2.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const S = info.width, N = S * S;
const orange = (i) => data[i * 4 + 3] > 200 && data[i * 4] > 70 && data[i * 4 + 2] < 0.42 * data[i * 4];

// Centre line = ellipse (conic fit to the orange pixels, outliers dropped).
let pts = [];
for (let y = 750; y < 2250; y += 2) for (let x = 550; x < 2450; x += 2) if (orange(y * S + x)) pts.push([(x - 1500) / 1000, (y - 1500) / 1000]);
let K;
const dist = (px, py) => {
  const x = (px - 1500) / 1000, y = (py - 1500) / 1000, [a, b, c, d, e] = K;
  const f = a * x * x + b * x * y + c * y * y + d * x + e * y - 1;
  return (1000 * f) / Math.hypot(2 * a * x + b * y + d, b * x + 2 * c * y + e);
};
for (let it = 0; it < 6; it++) {
  const M = Array.from({ length: 5 }, () => new Array(6).fill(0));
  for (const [x, y] of pts) {
    const v = [x * x, x * y, y * y, x, y];
    for (let i = 0; i < 5; i++) { for (let j = 0; j < 5; j++) M[i][j] += v[i] * v[j]; M[i][5] += v[i]; }
  }
  for (let i = 0; i < 5; i++) for (let k = 0; k < 5; k++) if (k !== i) {
    const f = M[k][i] / M[i][i];
    for (let j = i; j < 6; j++) M[k][j] -= f * M[i][j];
  }
  K = M.map((r, i) => r[5] / r[i]);
  pts = pts.filter(([x, y]) => Math.abs(dist(x * 1000 + 1500, y * 1000 + 1500)) < (it < 2 ? 60 : 30));
}
const spread = pts.map(([x, y]) => Math.abs(dist(x * 1000 + 1500, y * 1000 + 1500))).sort((a, b) => a - b);
const half = spread[(spread.length * 0.985) | 0] + 0.5;

// Centre and axes, to walk along the ring.
const [a, b, c, d, e] = K, det = 4 * a * c - b * b;
const x0 = (b * e - 2 * c * d) / det, y0 = (b * d - 2 * a * e) / det;
const F = a * x0 * x0 + b * x0 * y0 + c * y0 * y0 + d * x0 + e * y0 - 1;
const th = 0.5 * Math.atan2(b, a - c);
const q = (t) => a * Math.cos(t) ** 2 + b * Math.cos(t) * Math.sin(t) + c * Math.sin(t) ** 2;
const A = 1000 * Math.sqrt(-F / q(th)), B = 1000 * Math.sqrt(-F / q(th + Math.PI / 2));
const cx = 1500 + 1000 * x0, cy = 1500 + 1000 * y0;
const point = (t) => [cx + A * Math.cos(t) * Math.cos(th) - B * Math.sin(t) * Math.sin(th), cy + A * Math.cos(t) * Math.sin(th) + B * Math.sin(t) * Math.cos(th)];
const param = (x, y) => {
  const u = (x - cx) * Math.cos(th) + (y - cy) * Math.sin(th), v = -(x - cx) * Math.sin(th) + (y - cy) * Math.cos(th);
  return Math.atan2(v / B, u / A);
};
const STEPS = 3600, tOf = (k) => ((k % STEPS) / STEPS) * 2 * Math.PI - Math.PI;
const seen = Array.from({ length: STEPS }, (_, k) => { const [x, y] = point(tOf(k)); return orange(Math.round(y) * S + Math.round(x)); });
// The hidden arc = the longest unseen run.
let start = 0, length = 0;
for (let k = 0, run = 0; k < STEPS * 2; k++) {
  run = seen[k % STEPS] ? 0 : run + 1;
  if (run > length && run <= STEPS) { length = run; start = k - run + 1; }
}
const ends = [tOf(start - 12 + STEPS), tOf(start + length + 12)];
console.log('half width', half.toFixed(1), 'hidden arc', (length / 10).toFixed(1), 'deg', ends.map((t) => point(t).map(Math.round)));

const delta = (t, from) => Math.atan2(Math.sin(t - from), Math.cos(t - from));
const hidden = (t) => ((t - tOf(start)) + 4 * Math.PI) % (2 * Math.PI) < (length / STEPS) * 2 * Math.PI;
const clamp = (v) => Math.min(1, Math.max(0, v));
const ring = Buffer.alloc(N * 4), body = Buffer.from(data), cover = Buffer.alloc(N * 4);
const hole = new Uint8Array(N);
const EXT = (40 * Math.PI) / 180; // both halves meet: the ring is whole behind the dome
const sample = (x, y) => (Math.round(y) * S + Math.round(x)) * 4;
for (let y = 700; y < 2300; y++) for (let x = 500; x < 2500; x++) {
  const s = dist(x + 0.5, y + 0.5);
  if (Math.abs(s) > half + 8) continue;
  const i = y * S + x, o = i * 4, t = param(x + 0.5, y + 0.5);
  const k = clamp(half - Math.abs(s) + 0.5);
  if (!hidden(t)) {
    if (k && data[o + 3]) {
      const gx = dist(x + 1.5, y + 0.5) - s, gy = dist(x + 0.5, y + 1.5) - s, g = Math.hypot(gx, gy);
      const pull = Math.sign(s) * Math.max(0, Math.abs(s) - (half - 5));
      const inner = sample(x - (gx / g) * pull, y - (gy / g) * pull);
      data.copy(ring, o, inner, inner + 3); ring[o + 3] = Math.min(data[o + 3], Math.round(255 * k)); }
    if (Math.abs(s) < half + 5) hole[i] = 1;
  }
  // Under the dome: the cross-section found at the junction, carried on along the curve.
  for (const [end, dir] of [[ends[0], 1], [ends[1], -1]]) {
    const into = delta(t, end) * dir;
    if (into <= 0 || into > EXT || !k) continue;
    const [ex, ey] = point(end), [fx, fy] = point(end + 0.001);
    const len = Math.hypot(fx - ex, fy - ey), nx = -(fy - ey) / len, ny = (fx - ex) / len;
    const side = Math.sign(dist(ex + nx * 5, ey + ny * 5)) || 1;
    const from = sample(ex + nx * side * s - 0.5, ey + ny * side * s - 0.5);
    data.copy(ring, o, from, from + 3);
    ring[o + 3] = Math.round(255 * k);
  }
}
// Upper dome (outline in px of the render shown 1932 wide): drawn above the ring.
const dome = [[736, 590], [742, 565], [775, 520], [850, 440], [960, 380], [1095, 356], [1220, 375], [1345, 445], [1440, 550], [1492, 665], [1502, 765], [1488, 875], [1445, 975], [1412, 1004], [1345, 1010], [1250, 993], [1180, 973], [1095, 935], [985, 868], [892, 806], [820, 728], [768, 664], [742, 620]].map(([x, y]) => [(x * S) / 1932, (y * S) / 1932]);
const inside = (x, y) => {
  let yes = false;
  for (let i = 0, j = dome.length - 1; i < dome.length; j = i++) {
    const [xi, yi] = dome[i], [xj, yj] = dome[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) yes = !yes;
  }
  return yes;
};
for (let y = 520; y < 1600; y++) for (let x = 1100; x < 2360; x++) {
  const i = y * S + x, o = i * 4;
  if (data[o + 3] && inside(x + 0.5, y + 0.5) && !orange(i)) data.copy(cover, o, o, o + 4);
}
// Paint the ring out of the body: across the band, blend the pixels just outside it on either side.
const R = half + 7;
for (let i = 0; i < N; i++) {
  if (!hole[i]) continue;
  const x = (i % S) + 0.5, y = ((i / S) | 0) + 0.5;
  const s = dist(x, y), gx = dist(x + 1, y) - s, gy = dist(x, y + 1) - s, g = Math.hypot(gx, gy);
  const side = (target) => {
    const o = sample(x + (gx / g) * (target - s) - 0.5, y + (gy / g) * (target - s) - 0.5), al = data[o + 3] / 255;
    return [data[o] * al, data[o + 1] * al, data[o + 2] * al, al];
  };
  const lo = side(-R), hi = side(R), t = clamp((s + R) / (2 * R));
  const v = lo.map((value, ch) => value + (hi[ch] - value) * t);
  // Where only one side is solid, keep a crisp edge in the middle of the band.
  let al = v[3];
  if (Math.abs(lo[3] - hi[3]) > 0.5) al = (t < 0.5 ? lo[3] : hi[3]);
  const from = Math.abs(lo[3] - hi[3]) > 0.5 ? (t < 0.5 ? lo : hi) : v;
  for (let ch = 0; ch < 3; ch++) body[i * 4 + ch] = from[3] ? Math.min(255, Math.round(from[ch] / from[3])) : 0;
  body[i * 4 + 3] = Math.round(255 * clamp(al));
}
// Where the ring crossed the rim of the lower half the blend left a notch: the outline is redrawn there.
for (const [from, ctrl, to, axis] of [
  [[812, 1507], [852, 1490], [916, 1496], 'x'], // top-left corner: edge y per column, solid below
  [[1781, 2030], [1821, 2072], [1819, 2124], 'y'], // right corner: edge x per row, solid to the left
]) {
  for (let t = 0; t <= 1; t += 0.004) {
    const [x, y] = [0, 1].map((k) => (1 - t) ** 2 * from[k] + 2 * t * (1 - t) * ctrl[k] + t * t * to[k]);
    const edge = axis === 'x' ? y : x, inward = axis === 'x' ? 1 : -1;
    const at = (v) => (axis === 'x' ? Math.round(v) * S + Math.round(x) : Math.round(y) * S + Math.round(v)) * 4;
    const solid = at(edge + inward * 12);
    for (let depth = -50; depth <= 10; depth++) {
      const v = Math.round(edge) + inward * depth, o = at(v);
      const cover = clamp((v + 0.5 - edge) * inward + 0.5);
      if (!cover) body.fill(0, o, o + 4);
      else { body.copy(body, o, solid, solid + 3); body[o + 3] = Math.round(255 * cover); }
    }
  }
}
// No orange left behind at the two junctions (it stayed put while the ring moved away).
for (const end of ends) {
  const [ex, ey] = point(end);
  for (let y = Math.round(ey - 90); y < ey + 90; y++) for (let x = Math.round(ex - 90); x < ex + 90; x++) {
    const o = (y * S + x) * 4;
    if (Math.abs(dist(x + 0.5, y + 0.5)) > half + 8 || data[o + 2] > 0.4 * data[o] || !data[o + 3]) continue;
    body.fill(0, o, o + 4);
    cover.fill(0, o, o + 4);
  }
}
const png = (buf) => sharp(buf, { raw: { width: S, height: S, channels: 4 } }).png({ compressionLevel: 9 });
await png(body).toFile(path('body-r8.png'));
await png(ring).toFile(path('ring-r4.png'));
await png(cover).toFile(path('cover-r5.png'));
