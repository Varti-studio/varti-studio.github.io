/**
 * Layers of the "web application design" hero figure (`ui/HeroFigure.astro`): a rod through two dark rings and
 * a white half-sphere, an orange sphere at each end. Cut from `assets/images/services/web-application-design.png`
 * into `assets/images/services/web-application-design/`. Re-run after replacing the render:
 * `node scripts/split-skewer-figure.mjs`.
 * - `body.png`: half-sphere + rod. The rod under the end spheres is drawn in (colour interpolated along the
 *   axis), so a sphere may slide outward and show it.
 * - `ring-top.png`, `ring-bottom.png`: the dark rings (dark low-saturation pixels, grown by 5px for the
 *   antialiased rim; the rings lie behind the body: the rod and the half-sphere stay over them, so a ring slides along the rod).
 * - `sphere-top.png`, `sphere-bottom.png`: circles fitted to the outline (the rod axis runs through both centres).
 * Prints the boxes in % of the canvas for `src/data/hero-figures.ts` and the axis direction. `sharp` comes with Astro.
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';

const sharp = createRequire(import.meta.url)('sharp');
const dir = new URL('../src/assets/images/services/', import.meta.url);
const SLUG = 'web-application-design';
/** Approximate spheres (canvas px): centre and radius, refined from the outline. */
const GUESS = { top: { cx: 2392, cy: 404, r: 147 }, bottom: { cx: 742, cy: 2509, r: 104 } };
const PAD = 4;

function fitCircle(pts) {
  let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, sz = 0, sxz = 0, syz = 0;
  for (const [x, y] of pts) {
    const z = x * x + y * y;
    sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y; sz += z; sxz += x * z; syz += y * z;
  }
  const n = pts.length;
  const M = [[sxx, sxy, sx], [sxy, syy, sy], [sx, sy, n]];
  const B = [-sxz, -syz, -sz];
  const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const d0 = det(M);
  const col = (k) => M.map((row, i) => row.map((v, j) => (j === k ? B[i] : v)));
  const cx = -det(col(0)) / d0 / 2;
  const cy = -det(col(1)) / d0 / 2;
  return { cx, cy, r: Math.sqrt(cx * cx + cy * cy - det(col(2)) / d0) };
}

const raw = (w, h) => ({ raw: { width: w, height: h, channels: 4 } });
const pct = (v, t) => Number(((v / t) * 100).toFixed(4));

const { data, info } = await sharp(fileURLToPath(new URL(`${SLUG}.png`, dir))).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;
const A = (i) => data[i * 4 + 3];

// ---- axis through the two sphere centres; spheres from the outline, ignoring the rod tips ----
let axis = { x0: GUESS.top.cx, y0: GUESS.top.cy, x1: GUESS.bottom.cx, y1: GUESS.bottom.cy };
const along = (x, y) => {
  const dx = axis.x1 - axis.x0, dy = axis.y1 - axis.y0, L = Math.hypot(dx, dy);
  return { t: ((x - axis.x0) * dx + (y - axis.y0) * dy) / L, d: Math.abs((x - axis.x0) * dy - (y - axis.y0) * dx) / L };
};
const fit = (g) => {
  let c = { ...g };
  for (let it = 0; it < 4; it++) {
    const pts = [];
    for (let y = Math.floor(c.cy - c.r - 20); y <= c.cy + c.r + 20; y++) {
      for (let x = Math.floor(c.cx - c.r - 20); x <= c.cx + c.r + 20; x++) {
        const a = A(y * W + x);
        if (a < 60 || a > 200 || along(x, y).d < 22) continue;
        if (Math.abs(Math.hypot(x + 0.5 - c.cx, y + 0.5 - c.cy) - c.r) < 14) pts.push([x + 0.5, y + 0.5]);
      }
    }
    c = fitCircle(pts);
  }
  return c;
};
const S = { top: fit(GUESS.top), bottom: fit(GUESS.bottom) };
axis = { x0: S.top.cx, y0: S.top.cy, x1: S.bottom.cx, y1: S.bottom.cy };
const L = Math.hypot(axis.x1 - axis.x0, axis.y1 - axis.y0);
const ux = (axis.x1 - axis.x0) / L, uy = (axis.y1 - axis.y0) / L; // top → bottom
// rod half width: median run of opaque pixels across the axis, between the bottom sphere and its ring
const runs = [];
for (let t = S.bottom.r + 160; t < S.bottom.r + 260; t += 4) {
  const px0 = axis.x1 + ux * t, py0 = axis.y1 + uy * t;
  let n = 0;
  for (let k = -40; k <= 40; k += 0.5) if (A(Math.round(py0 + ux * k) * W + Math.round(px0 - uy * k)) > 128) n += 0.5;
  if (n < 40) runs.push(n);
}
runs.sort((a, b) => a - b);
const ROD = runs.length ? runs[runs.length >> 1] / 2 : 8; // half width
console.log(SLUG, 'spheres', JSON.stringify(S, (k, v) => (typeof v === 'number' ? Number(v.toFixed(1)) : v)), 'rod half width', ROD, 'axis (top→bottom)', ux.toFixed(4), uy.toFixed(4));

// ---- dark rings ----
const dark = new Uint8Array(N);
for (let i = 0; i < N; i++) {
  if (A(i) < 200) continue;
  const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  if ((r + g + b) / 3 < 135 && (mx - mn) / mx < 0.25) dark[i] = 1;
}
const lab = new Uint8Array(N);
const comps = [];
for (let s0 = 0; s0 < N; s0++) {
  if (!dark[s0] || lab[s0]) continue;
  const st = [s0], px = [];
  lab[s0] = 1;
  while (st.length) {
    const p = st.pop();
    px.push(p);
    const x = p % W, y = (p / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Y = y + dy;
      if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const q = Y * W + X;
      if (dark[q] && !lab[q]) { lab[q] = 1; st.push(q); }
    }
  }
  if (px.length > 40000) comps.push(px); // the rings; the small dark bits are grooves of the half-sphere
}
// top ring = the one nearer the top sphere; the bottom ring is two pieces split by the rod
const meanT = (px) => px.reduce((s, p) => s + along(p % W, (p / W) | 0).t, 0) / px.length;
const ringPieces = { top: [], bottom: [] };
for (const px of comps) (meanT(px) < L / 2 ? ringPieces.top : ringPieces.bottom).push(px);
const ringMask = { top: new Uint8Array(N), bottom: new Uint8Array(N) };
for (const key of ['top', 'bottom']) for (const px of ringPieces[key]) for (const p of px) ringMask[key][p] = 1;
const grow = (m, r) => {
  const out = new Uint8Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!m[y * W + x]) continue;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H) out[Y * W + X] = 1; }
  }
  return out;
};
const ringGrown = { top: grow(ringMask.top, 5), bottom: grow(ringMask.bottom, 5) };
// The glass ring shows a light streak around the rod, which cuts the dark mask: close it, so the whole band
// across the rod moves with the ring.
for (const key of ['top', 'bottom']) {
  let t0 = Infinity, t1 = -Infinity;
  for (const px of ringPieces[key]) for (const p of px) { const t = along(p % W, (p / W) | 0).t; if (t < t0) t0 = t; if (t > t1) t1 = t; }
  for (let i = 0; i < N; i++) {
    if (ringGrown[key][i] || A(i) === 0) continue;
    const { t, d } = along(i % W, (i / W) | 0);
    if (d <= 60 && t >= t0 && t <= t1) ringGrown[key][i] = 1;
  }
}

// ---- layers ----
const body = Buffer.from(data);
const layers = { 'ring-top': Buffer.alloc(N * 4), 'ring-bottom': Buffer.alloc(N * 4), 'sphere-top': Buffer.alloc(N * 4), 'sphere-bottom': Buffer.alloc(N * 4) };
const put = (name, i, al) => {
  if (al <= 0) return;
  data.copy(layers[name], i * 4, i * 4, i * 4 + 3);
  layers[name][i * 4 + 3] = al;
};
const inRod = new Uint8Array(N);
for (let i = 0; i < N; i++) if (A(i) > 0 && along(i % W, (i / W) | 0).d <= ROD + 3) inRod[i] = 1;
const aa = (d, r) => Math.min(1, Math.max(0, r + 0.5 - d));
const rodAt = (t) => { // rod colour at a position along the axis (mean of the opaque pixels on it)
  let r = 0, g = 0, b = 0, n = 0;
  for (let k = -3; k <= 3; k++) for (let s = -1; s <= 1; s += 0.5) {
    const x = Math.round(axis.x0 + ux * (t + k) - uy * s), y = Math.round(axis.y0 + uy * (t + k) + ux * s), i = y * W + x;
    if (A(i) > 250) { r += data[i * 4]; g += data[i * 4 + 1]; b += data[i * 4 + 2]; n++; }
  }
  return n ? [r / n, g / n, b / n] : null;
};
for (const [key, name] of [['top', 'sphere-top'], ['bottom', 'sphere-bottom']]) {
  const c = S[key];
  const tc = along(c.cx, c.cy).t;
  const a = rodAt(tc - c.r - 25) ?? rodAt(tc - c.r - 45), b = rodAt(tc + c.r + 25) ?? rodAt(tc + c.r + 45);
  for (let y = Math.floor(c.cy - c.r - 8); y <= c.cy + c.r + 8; y++) {
    for (let x = Math.floor(c.cx - c.r - 8); x <= c.cx + c.r + 8; x++) {
      const i = y * W + x, d = Math.hypot(x + 0.5 - c.cx, y + 0.5 - c.cy);
      if (d > c.r + 6) continue;
      if (d > c.r + 1.5 && inRod[i]) continue; // rod outside the circle stays in the body
      put(name, i, d <= c.r + 1.5 ? Math.min(A(i), Math.round(255 * aa(d, c.r))) : A(i));
      body.fill(0, i * 4, i * 4 + 4);
      // the rod behind the sphere
      const { t, d: dp } = along(x + 0.5, y + 0.5);
      if (d <= c.r + 3 && dp <= ROD + 1) {
        const f = Math.min(1, Math.max(0, (t - (tc - c.r - 25)) / (2 * c.r + 50)));
        const col = a && b ? a.map((v, k) => v + (b[k] - v) * f) : (a ?? b);
        const al = Math.round(255 * Math.min(1, Math.max(0, ROD + 0.5 - dp)));
        for (let k = 0; k < 3; k++) body[i * 4 + k] = Math.round(col[k]);
        body[i * 4 + 3] = Math.max(body[i * 4 + 3], al);
      }
    }
  }
}
// the half-sphere + rod = the one big bright component; its pixels (and 2px around it) never move with a ring
const bright = new Uint8Array(N);
// (the rod band is left out: the glass ring shows a soft light streak around the rod, which belongs to the ring)
for (let i = 0; i < N; i++) if (A(i) > 200 && (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]) / 3 >= 135 && along(i % W, (i / W) | 0).d > ROD + 3) bright[i] = 1;
const big = new Uint8Array(N);
{
  const seen = new Uint8Array(N);
  for (let s0 = 0; s0 < N; s0++) {
    if (!bright[s0] || seen[s0]) continue;
    const st = [s0], px = [];
    seen[s0] = 1;
    while (st.length) {
      const p = st.pop();
      px.push(p);
      const x = p % W, y = (p / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = x + dx, Y = y + dy;
        if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const q = Y * W + X;
        if (bright[q] && !seen[q]) { seen[q] = 1; st.push(q); }
      }
    }
    if (px.length > 100000) for (const p of px) big[p] = 1;
  }
}
const nearBig = grow(big, 2);
// The rings lie BEHIND the body (the rod and the half-sphere are drawn over them), so a ring slides along the
// rod without a seam: its layer also holds a copy of the rod (moving along the axis, it is invisible).
// SEPARATE_RINGS = false (owner, 2026-12-02): a ring sliding along the rod always left a seam (the glass streak around the
// rod, the rod's copy), so the rings stay in the body and only the end spheres slide.
const SEPARATE_RINGS = false; // owner, 2026-12-03: tilting rings (-r4…r7) were tried and dropped; the rings stay in the body
for (const key of SEPARATE_RINGS ? ['top', 'bottom'] : []) {
  for (let i = 0; i < N; i++) {
    if (!ringGrown[key][i] || A(i) === 0 || !body[i * 4 + 3]) continue;
    const dp = along(i % W, (i / W) | 0).d;
    // r4: the rod (and the glass streak across it) stays in the body; a tilting ring only scales along the rod, so a rod
    // copy in the ring layer would show as ticks along the rod.
    if (dp <= ROD + 1.5) continue;
    if (!big[i]) put(`ring-${key}`, i, A(i));
    if (!nearBig[i]) body.fill(0, i * 4, i * 4 + 4);
  }
}

// The rod stays in the body, but the glass lightens it where it crosses a ring (a streak that would stay put while the ring
// tilts, as ticks along the rod): repaint the rod over each ring's span from the clean rod just outside it.
if (SEPARATE_RINGS) {
  const dx = axis.x1 - axis.x0, dy = axis.y1 - axis.y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  const sample = (x, y, ts, t) => {
    const X = Math.round(x + (ts - t) * ux), Y = Math.round(y + (ts - t) * uy), o = (Y * W + X) * 4;
    return [data[o], data[o + 1], data[o + 2]];
  };
  for (const key of ['top', 'bottom']) {
    let t0 = Infinity, t1 = -Infinity;
    for (const px of ringPieces[key]) for (const p of px) { const t = along(p % W, (p / W) | 0).t; if (t < t0) t0 = t; if (t > t1) t1 = t; }
    const GAP = 14;
    for (let i = 0; i < N; i++) {
      if (body[i * 4 + 3] < 250) continue;
      const x = i % W, y = (i / W) | 0, { t, d } = along(x, y);
      if (d > ROD + 1.5 || t < t0 - GAP || t > t1 + GAP) continue;
      const k = Math.min(1, Math.max(0, (t - (t0 - GAP)) / (t1 - t0 + 2 * GAP)));
      const a = sample(x, y, t0 - GAP - 6, t), b = sample(x, y, t1 + GAP + 6, t);
      for (let c = 0; c < 3; c++) body[i * 4 + c] = Math.round(a[c] * (1 - k) + b[c] * k);
    }
  }
}

// ---- output + check ----
const out = new URL(`${SLUG}/`, dir);
mkdirSync(out, { recursive: true });
const crop = async (name, buf) => {
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let i = 0; i < N; i++) {
    if (!buf[i * 4 + 3]) continue;
    const x = i % W, y = (i / W) | 0;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  x0 -= PAD; y0 -= PAD; x1 += PAD; y1 += PAD;
  await sharp(buf, raw(W, H)).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }).png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL(`${name}-r3.png`, out)));
  console.log(SLUG, name, { x: pct(x0, W), y: pct(y0, H), width: pct(x1 - x0 + 1, W), px: [x1 - x0 + 1, y1 - y0 + 1] });
  if (name.startsWith('ring')) {
    const m = ringMask[name.slice(5)];
    let sx = 0, sy = 0, n = 0;
    for (let i = 0; i < N; i++) if (m[i]) { sx += i % W; sy += (i / W) | 0; n++; }
    console.log(SLUG, name, 'origin % of layer', { x: pct(sx / n - x0, x1 - x0 + 1), y: pct(sy / n - y0, y1 - y0 + 1) });
  }
};
for (const [name, buf] of Object.entries(layers)) if (!name.startsWith('ring') || SEPARATE_RINGS) await crop(name, buf);
await sharp(body, raw(W, H)).png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL("body-r3.png", out)));
let off = 0;
for (let i = 0; i < N; i++) {
  let v = [0, 0, 0], a = 0;
  for (const buf of [layers['ring-bottom'], layers['ring-top'], body, layers['sphere-bottom'], layers['sphere-top']]) {
    const al = buf[i * 4 + 3] / 255;
    for (let c = 0; c < 3; c++) v[c] = buf[i * 4 + c] * al + v[c] * (1 - al);
    a = al + a * (1 - al);
  }
  for (let c = 0; c < 3; c++) if (Math.abs(v[c] - (data[i * 4 + c] * A(i)) / 255) > 8) off++;
}
console.log(SLUG, 'channel values off by >8 at rest:', off);
