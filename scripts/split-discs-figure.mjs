/**
 * Layers of the "branding and identity" hero figure (`ui/HeroFigure.astro`): a small white disc with an orange
 * sphere resting on it, a black glass disc and a big white disc. Cut from `assets/images/services/branding-and-identity.png`
 * into `assets/images/services/branding-and-identity/`. Re-run after replacing the render:
 * `node scripts/split-discs-figure.mjs` (then bump `REV` here and in `src/data/hero-figures.ts`: the dev server
 * caches `/_image` for a year).
 * - `discs-r*.png`: the black glass disc + the big white disc (one piece: the glass disc lies over the white one).
 * - `sphere-r*.png`: the orange sphere (circle fitted to its outline, edge colour taken from just inside it).
 * - `body-r*.png`: the small disc; its surface under the sphere's lower rim is rebuilt (BAND px deep), so the
 *   sphere may lift without leaving a hole.
 * Prints the boxes in % of the canvas for `hero-figures.ts`. `sharp` comes with Astro.
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';

const sharp = createRequire(import.meta.url)('sharp');
const dir = new URL('../src/assets/images/services/', import.meta.url);
const SLUG = 'branding-and-identity';
const REV = 'r1';
/** Canvas px of the bowl rebuilt under the sphere. */
const BAND = 60;
/** The dark contact rim just outside the sphere's outline is rebuilt too (it would stay behind when the sphere lifts). */
const RIM = 6;
const PAD = 4;

const raw = (w, h) => ({ raw: { width: w, height: h, channels: 4 } });
const pct = (v, t) => Number(((v / t) * 100).toFixed(4));
const { data, info } = await sharp(fileURLToPath(new URL(`${SLUG}.png`, dir))).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;
const A = (i) => data[i * 4 + 3];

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
const components = (mask) => {
  const lab = new Uint8Array(N), out = [];
  for (let s = 0; s < N; s++) {
    if (!mask[s] || lab[s]) continue;
    const st = [s], px = [];
    lab[s] = 1;
    while (st.length) {
      const p = st.pop();
      px.push(p);
      const x = p % W, y = (p / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = x + dx, Y = y + dy;
        if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const q = Y * W + X;
        if (mask[q] && !lab[q]) { lab[q] = 1; st.push(q); }
      }
    }
    out.push(px);
  }
  return out.sort((a, b) => b.length - a.length);
};

// ---- the two pieces of the figure: [0] glass + big disc, [1] small disc with the sphere ----
const present = new Uint8Array(N);
for (let i = 0; i < N; i++) if (A(i) > 2) present[i] = 1;
const comps = components(present);
if (comps.length < 2 || comps[1].length < 100000) throw new Error('expected two pieces');
const bubblePx = comps[0]; // the discs piece (named bubble below)
console.log(SLUG, 'components', comps.slice(0, 4).map((c) => c.length));

// ---- orange sphere ----
const orange = new Uint8Array(N);
for (let i = 0; i < N; i++) {
  if (A(i) < 250) continue;
  const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  if ((mx - mn) / mx > 0.45 && r > 140 && g < r - 25) orange[i] = 1;
}
const oc = components(orange)[0];
const inO = new Uint8Array(N);
for (const p of oc) inO[p] = 1;
let pts = [];
for (const p of oc) {
  const x = p % W, y = (p / W) | 0;
  if (!inO[p - 1] || !inO[p + 1] || !inO[p - W] || !inO[p + W]) pts.push([x + 0.5, y + 0.5]);
}
let S = fitCircle(pts);
for (let it = 0; it < 5; it++) {
  pts = pts.filter(([x, y]) => Math.abs(Math.hypot(x - S.cx, y - S.cy) - S.r) < 6);
  S = fitCircle(pts);
}
// Refine the outline: along rays from the centre, the saturation drops steepest at the real edge.
const sat = (x, y) => {
  const i = (Math.round(y) * W + Math.round(x)) * 4, mx = Math.max(data[i], data[i + 1], data[i + 2]), mn = Math.min(data[i], data[i + 1], data[i + 2]);
  return mx ? (mx - mn) / mx : 0;
};
for (let it = 0; it < 3; it++) {
  const edge = [];
  for (let k = 0; k < 720; k++) {
    const t = (k / 720) * Math.PI * 2, ux = Math.cos(t), uy = Math.sin(t);
    let best = -1, br = 0;
    for (let r = S.r - 14; r <= S.r + 14; r += 0.5) {
      const drop = sat(S.cx + ux * (r - 2), S.cy + uy * (r - 2)) - sat(S.cx + ux * (r + 2), S.cy + uy * (r + 2));
      if (drop > best) { best = drop; br = r; }
    }
    if (best > 0.25) edge.push([S.cx + ux * br, S.cy + uy * br]);
  }
  let c = fitCircle(edge);
  for (let j = 0; j < 4; j++) c = fitCircle(edge.filter(([x, y]) => Math.abs(Math.hypot(x - c.cx, y - c.cy) - c.r) < 3));
  S = c;
}
console.log(SLUG, 'sphere', JSON.stringify(S, (k, v) => (typeof v === 'number' ? Number(v.toFixed(1)) : v)), 'edge points', pts.length);

// ---- layers ----
const body = Buffer.from(data);
const sphere = Buffer.alloc(N * 4);
const bubble = Buffer.alloc(N * 4);
for (const p of bubblePx) {
  data.copy(bubble, p * 4, p * 4, p * 4 + 4);
  body.fill(0, p * 4, p * 4 + 4);
}
const dS = (x, y) => Math.hypot(x + 0.5 - S.cx, y + 0.5 - S.cy);
const aa = (d, r) => Math.min(1, Math.max(0, r + 0.5 - d));
const unknown = [];
const isU = new Uint8Array(N);
const interior = new Uint8Array(N);
const px = new Float32Array(N * 3);
for (let y = Math.floor(S.cy - S.r - 6); y <= S.cy + S.r + 6; y++) {
  for (let x = Math.floor(S.cx - S.r - 6); x <= S.cx + S.r + 6; x++) {
    const i = y * W + x, d = dS(x, y);
    if (d > S.r + RIM) continue;
    const inSphere = d <= S.r + 1.5;
    // edge pixels keep the colour from just inside the outline (no bowl fringe on the sphere)
    let src = i * 4;
    if (d > S.r - 1.5) {
      const ux = (x + 0.5 - S.cx) / (d || 1), uy = (y + 0.5 - S.cy) / (d || 1);
      src = (Math.round(S.cy + uy * (S.r - 3.5)) * W + Math.round(S.cx + ux * (S.r - 3.5))) * 4;
    }
    if (inSphere) {
      data.copy(sphere, i * 4, src, src + 3);
      sphere[i * 4 + 3] = Math.min(A(i), Math.round(255 * aa(d, S.r)));
    }
    if (d >= S.r - BAND) {
      isU[i] = 1;
      unknown.push(i);
      const ux = (x + 0.5 - S.cx) / (d || 1), uy = (y + 0.5 - S.cy) / (d || 1);
      const o = (Math.round(S.cy + uy * (S.r + RIM + 4)) * W + Math.round(S.cx + ux * (S.r + RIM + 4))) * 4;
      for (let c = 0; c < 3; c++) px[i * 3 + c] = data[o + c];
    } else interior[i] = 1;
  }
}
const valid = (x, y) => {
  if (x < 0 || y < 0 || x >= W || y >= H) return false;
  const i = y * W + x;
  if (isU[i]) return true;
  if (interior[i]) return false;
  return dS(x, y) > S.r + RIM && A(i) > 250;
};
for (let it = 0; it < 400; it++) {
  for (const i of unknown) {
    const x = i % W, y = (i / W) | 0;
    let n = 0;
    const t = [0, 0, 0];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!valid(x + dx, y + dy)) continue;
      const q = (y + dy) * W + x + dx;
      n++;
      for (let c = 0; c < 3; c++) t[c] += isU[q] ? px[q * 3 + c] : data[q * 4 + c];
    }
    if (n) for (let c = 0; c < 3; c++) px[i * 3 + c] = t[c] / n;
  }
}
// The sphere hides part of the small disc's rear edge: continue the visible edge across it with a parabola
// (the arc is short), then the alpha under the sphere is 1 below that edge and 0 above it.
const inB = new Uint8Array(N);
for (const p of comps[1]) inB[p] = 1;
const edgePts = [];
for (let x = Math.floor(S.cx - S.r - 260); x <= S.cx + S.r + 260; x++) {
  const span = Math.abs(x + 0.5 - S.cx) < S.r + RIM;
  const yb = span ? S.cy + Math.sqrt(Math.max(0, (S.r + RIM) ** 2 - (x + 0.5 - S.cx) ** 2)) : -1;
  let y = Math.floor(S.cy - S.r - 200);
  for (; y < H; y++) {
    if (span && y <= yb) continue; // inside the circle
    if (inB[y * W + x] && A(y * W + x) > 128 && !orange[y * W + x]) break;
  }
  if (y >= H) continue;
  if (span && y < yb + 6) continue; // the disc is already there right under the circle: its edge is hidden
  edgePts.push([x, y]);
}
{
  // least squares y = a + b t + c t²
  const m = [0, 0, 0, 0, 0], v = [0, 0, 0];
  for (const [x, y] of edgePts) {
    const t = (x - S.cx) / 100;
    for (let k = 0; k < 5; k++) m[k] += t ** k;
    for (let k = 0; k < 3; k++) v[k] += y * t ** k;
  }
  const M = [[m[0], m[1], m[2]], [m[1], m[2], m[3]], [m[2], m[3], m[4]]];
  const det = (q) => q[0][0] * (q[1][1] * q[2][2] - q[1][2] * q[2][1]) - q[0][1] * (q[1][0] * q[2][2] - q[1][2] * q[2][0]) + q[0][2] * (q[1][0] * q[2][1] - q[1][1] * q[2][0]);
  const D = det(M);
  const sol = [0, 1, 2].map((k) => det(M.map((row, i) => row.map((val, j) => (j === k ? v[i] : val)))) / D);
  const para = (x) => { const t = (x + 0.5 - S.cx) / 100; return sol[0] + sol[1] * t + sol[2] * t * t; };
  // the parabola is only approximate: pin it to the visible edge on both sides of the hidden stretch
  const gap = edgePts.findIndex((p, k) => k > 0 && p[0] - edgePts[k - 1][0] > 3);
  const side = (pts) => pts.reduce((acc, [x, y]) => acc + (y - para(x)), 0) / pts.length;
  const left = edgePts.slice(Math.max(0, gap - 6), gap), right = edgePts.slice(gap, gap + 6);
  const xl = left[left.length - 1][0], xr = right[0][0];
  const rl = side(left), rr = side(right);
  var edgeY = (x) => {
    const k = Math.min(1, Math.max(0, (x - xl) / (xr - xl)));
    return para(x) + rl + (rr - rl) * k;
  };
  let err = 0;
  for (const [x, y] of edgePts) err += (edgeY(x) - y) ** 2;
  console.log(SLUG, 'rear edge points', edgePts.length, 'rms', Math.sqrt(err / edgePts.length).toFixed(1));
}
for (const i of unknown) {
  const x = i % W, y = (i / W) | 0;
  for (let c = 0; c < 3; c++) body[i * 4 + c] = Math.round(px[i * 3 + c]);
  body[i * 4 + 3] = Math.round(255 * Math.min(1, Math.max(0, y + 0.5 - edgeY(x) + 0.5)));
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
  await sharp(buf, raw(W, H)).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }).png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL(`${name}-${REV}.png`, out)));
  console.log(SLUG, name, { x: pct(x0, W), y: pct(y0, H), width: pct(x1 - x0 + 1, W), px: [x1 - x0 + 1, y1 - y0 + 1] });
};
await crop('discs', bubble);
await crop('sphere', sphere);
await sharp(body, raw(W, H)).png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL(`body-${REV}.png`, out)));
let off = 0;
for (let i = 0; i < N; i++) {
  let v = [0, 0, 0], a = 0;
  for (const buf of [body, sphere, bubble]) {
    const al = buf[i * 4 + 3] / 255;
    for (let c = 0; c < 3; c++) v[c] = buf[i * 4 + c] * al + v[c] * (1 - al);
    a = al + a * (1 - al);
  }
  for (let c = 0; c < 3; c++) if (Math.abs(v[c] - (data[i * 4 + c] * A(i)) / 255) > 8) off++;
}
console.log(SLUG, 'channel values off by >8 at rest:', off);
