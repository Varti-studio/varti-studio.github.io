/**
 * Mobile Application Design hero: splits the disc off the rod so it can turn (`data/hero-figures.ts`).
 * Run after `split-hero-figure.mjs` (uses its `body-r3` / `sphere-bottom-r3`). Writes, in the figure folder:
 * `disc-r4` (rod painted out, the part under the top sphere rebuilt inside the fitted rear edge),
 * `rod-top-r4` (over the disc), `rod-bottom-r4` (full canvas, the new body) and `sphere-bottom-r4`
 * (completed to a whole circle: the turning disc uncovers a little of it).
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const sharp = createRequire(import.meta.url)('sharp');
const dir = new URL('../src/assets/images/services/mobile-application-design/', import.meta.url);
const path = (name) => fileURLToPath(new URL(name, dir));
const S = 3000, N = S * S;
const load = async (name) => (await sharp(path(name)).ensureAlpha().raw().toBuffer({ resolveWithObject: true }));
const body = (await load('body-r3.png')).data;
const low = await load('sphere-bottom-r3.png');

const TOP = { cx: 1741, cy: 716, r: 465 }; // front sphere
const BOT = { cx: 1364, cy: 2292, r: 335 }; // back sphere
const PIVOT = [1534, 1531]; // where the rod enters the disc
const clamp = (v) => Math.min(1, Math.max(0, v));
const seg = (x, y, [ax, ay], [bx, by]) => {
  const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2));
  return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay));
};
const upper = (x, y) => seg(x, y, [857, 226], PIVOT);
const lower = (x, y) => seg(x, y, [1750, 1960], [2178, 2780]);
// Disc lower edge where the lower rod leaves it: a line through the last disc pixel on either side of the rod.
const lastY = (x) => { let y = 1850; while (body[(y * S + x) * 4 + 3] > 128) y++; return y; };
const [e0, e1] = [lastY(1720), lastY(1830)];
const lowerEdge = (x) => e0 + ((e1 - e0) / 110) * (x - 1720);
console.log('lower edge', e0, e1);
const inTop = (x, y, pad) => Math.hypot(x - TOP.cx, y - TOP.cy) < TOP.r + pad;

// Rear edge of the disc = an ellipse arc: conic fit to the first opaque pixel of each free column.
const pts = [];
for (let x = 420; x < 2700; x += 3) {
  for (let y = 300; y < 2200; y++) {
    if (body[(y * S + x) * 4 + 3] <= 128 || upper(x, y) < 24 || inTop(x, y, 14)) continue;
    if (!inTop(x, y - 2, 14)) pts.push([(x - 1500) / 1000, (y - 1500) / 1000]);
    break;
  }
}
function conic(points, side) {
  let use = points, curve;
  for (let it = 0; it < 4; it++) {
    const M = Array.from({ length: 5 }, () => new Array(6).fill(0));
    for (const [x, y] of use) {
      const v = [x * x, x * y, y * y, x, y];
      for (let i = 0; i < 5; i++) { for (let j = 0; j < 5; j++) M[i][j] += v[i] * v[j]; M[i][5] += v[i]; }
    }
    for (let i = 0; i < 5; i++) for (let k = 0; k < 5; k++) if (k !== i) {
      const f = M[k][i] / M[i][i];
      for (let j = i; j < 6; j++) M[k][j] -= f * M[i][j];
    }
    const [a, b, c, d, e] = M.map((r, i) => r[5] / r[i]);
    curve = (px) => {
      const x = (px - 1500) / 1000, B = b * x + e, D = B * B - 4 * c * (a * x * x + d * x - 1);
      if (D < 0) return side < 0 ? Infinity : -Infinity;
      const r = [(-B + Math.sqrt(D)) / (2 * c), (-B - Math.sqrt(D)) / (2 * c)];
      return 1500 + 1000 * (side < 0 ? Math.min(...r) : Math.max(...r));
    };
    const off = ([x, y]) => Math.abs(curve(x * 1000 + 1500) - (y * 1000 + 1500));
    const err = use.map(off).sort((p, q) => p - q);
    console.log(side < 0 ? 'rear' : 'lower', 'edge fit: median', err[err.length >> 1].toFixed(1), 'p90', err[(err.length * 0.9) | 0].toFixed(1), 'px', use.length);
    use = points.filter((p) => off(p) < Math.max(3, err[err.length >> 1] * 2.5));
  }
  return curve;
}
const rearY = conic(pts, -1);
// Front (lower) edge, from the untouched render, in the columns where only background lies below the disc.
const render = (await load('../mobile-application-design.png')).data;
const under = [];
for (let x = 440; x < 2680; x += 3) {
  if (Math.abs(x - BOT.cx) < BOT.r + 20 || (x > 1680 && x < 2230)) continue;
  for (let y = 2500; y > 900; y--) if (render[(y * S + x) * 4 + 3] > 128) { under.push([(x - 1500) / 1000, (y + 1 - 1500) / 1000]); break; }
}
const frontY = conic(under, 1);

/** Push-pull fill of `hole` pixels from `src` pixels. */
function fill(rgba, hole, src) {
  const levels = [{ w: S, h: S, v: new Float32Array(N * 3), k: new Float32Array(N) }];
  for (let i = 0; i < N; i++) if (src[i]) { levels[0].k[i] = 1; for (let c = 0; c < 3; c++) levels[0].v[i * 3 + c] = rgba[i * 4 + c]; }
  while (levels.at(-1).w > 1) {
    const p = levels.at(-1), w = Math.ceil(p.w / 2), h = Math.ceil(p.h / 2);
    const n = { w, h, v: new Float32Array(w * h * 3), k: new Float32Array(w * h) };
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      const i = y * p.w + x, j = (y >> 1) * w + (x >> 1);
      if (!p.k[i]) continue;
      n.k[j] += p.k[i];
      for (let c = 0; c < 3; c++) n.v[j * 3 + c] += p.v[i * 3 + c] * p.k[i];
    }
    for (let j = 0; j < w * h; j++) if (n.k[j]) { for (let c = 0; c < 3; c++) n.v[j * 3 + c] /= n.k[j]; n.k[j] = Math.min(1, n.k[j]); }
    levels.push(n);
  }
  for (let l = levels.length - 2; l >= 0; l--) {
    const p = levels[l], q = levels[l + 1];
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      const i = y * p.w + x;
      if (p.k[i] >= 1) continue;
      const fx = Math.min(q.w - 1, Math.max(0, x / 2 - 0.25)), fy = Math.min(q.h - 1, Math.max(0, y / 2 - 0.25));
      const x0 = fx | 0, y0 = fy | 0, x1 = Math.min(q.w - 1, x0 + 1), y1 = Math.min(q.h - 1, y0 + 1), tx = fx - x0, ty = fy - y0;
      for (let c = 0; c < 3; c++) {
        const at = (xx, yy) => q.v[(yy * q.w + xx) * 3 + c];
        const up = (at(x0, y0) * (1 - tx) + at(x1, y0) * tx) * (1 - ty) + (at(x0, y1) * (1 - tx) + at(x1, y1) * tx) * ty;
        p.v[i * 3 + c] = p.v[i * 3 + c] * p.k[i] + up * (1 - p.k[i]);
      }
      p.k[i] = 1;
    }
  }
  for (let i = 0; i < N; i++) if (hole[i]) for (let c = 0; c < 3; c++) rgba[i * 4 + c] = Math.round(levels[0].v[i * 3 + c]);
}

const disc = Buffer.from(body), rodTop = Buffer.alloc(N * 4), rodBot = Buffer.alloc(N * 4);
const hole = new Uint8Array(N), src = new Uint8Array(N);
for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
  const i = y * S + x, o = i * 4, al = body[o + 3];
  const du = upper(x, y), dl = lower(x, y), ry = rearY(x);
  if (dl < 16 && y > lowerEdge(x)) { body.copy(rodBot, o, o, o + 4); disc.fill(0, o, o + 4); continue; }
  const onDisc = y >= ry && y < 2600;
  if (inTop(x, y, 22)) {
    // under the front sphere: rebuild the disc below the fitted edge, nothing above it
    const cover = clamp(y - ry + 0.5);
    if (cover > 0) { hole[i] = 1; disc[o + 3] = Math.round(255 * cover); }
    else if (du >= 13) disc.fill(0, o, o + 4);
  }
  if (du < 13) {
    if (onDisc && y <= PIVOT[1] + 8) {
      const k = clamp((9.5 - du) / 2);
      if (k && al) { body.copy(rodTop, o, o, o + 3); rodTop[o + 3] = Math.round(al * k); }
      hole[i] = 1; disc[o + 3] = 255;
    } else if (y < ry) { if (!inTop(x, y, 1)) body.copy(rodTop, o, o, o + 4); disc.fill(0, o, o + 4); }
  }
  if (!hole[i] && disc[o + 3] > 250 && y >= ry + 3 && !inTop(x, y, 22) && du >= 13) src[i] = 1;
}
fill(disc, hole, src);
// Relax the rebuilt area into a smooth surface (the pyramid fill alone leaves a visible crease).
{
  const list = [];
  for (let i = 0; i < N; i++) if (hole[i]) list.push(i);
  const v = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) v[i * 3 + c] = disc[i * 4 + c];
  for (let it = 0; it < 900; it++) for (const i of list) {
    const near = [i - 1, i + 1, i - S, i + S].filter((q) => hole[q] || src[q]);
    if (!near.length) continue;
    for (let c = 0; c < 3; c++) {
      let t = 0;
      for (const q of near) t += v[q * 3 + c];
      v[i * 3 + c] += 1.9 * (t / near.length - v[i * 3 + c]);
    }
  }
  for (const i of list) for (let c = 0; c < 3; c++) disc[i * 4 + c] = Math.round(Math.min(255, Math.max(0, v[i * 3 + c])));
}
// Both edges redrawn smooth: the old cuts left ragged pixels that showed once the disc moved.
for (let x = 0; x < S; x++) {
  for (const [edge, dir, reach] of [[frontY(x), -1, 40], [rearY(x), 1, 22]]) {
    if (!Number.isFinite(edge) || x < 470 || x > 2640) continue;
    const inner = (Math.round(edge) + dir * 9) * S + x;
    const from = disc[inner * 4 + 3] > 250 ? disc : render;
    const rgb = [from[inner * 4], from[inner * 4 + 1], from[inner * 4 + 2]];
    for (let y = Math.round(edge) - reach; y <= Math.round(edge) + reach; y++) {
      const o = (y * S + x) * 4, depth = (y + 0.5 - edge) * dir;
      const cover = Math.round(255 * clamp(depth / 1.6 + 0.5));
      if (!cover) disc.fill(0, o, o + 4);
      else if (depth < 8) { disc.set(rgb, o); disc[o + 3] = cover; }
    }
  }
}

// Back sphere: whole circle.
const sphere = Buffer.alloc(N * 4);
const lx = Math.round(0.336 * S), ly = Math.round(0.687667 * S);
for (let y = 0; y < low.info.height; y++) low.data.copy(sphere, ((ly + y) * S + lx) * 4, y * low.info.width * 4, (y + 1) * low.info.width * 4);
const sh = new Uint8Array(N), ss = new Uint8Array(N);
// Where the old cut ran, per column: its edge pixels still carry the disc colour, so 36px below it is repainted too.
const cut = new Int32Array(S).fill(-1);
for (let x = 0; x < S; x++) for (let y = 1850; y < 2650; y++) if (sphere[(y * S + x) * 4 + 3] > 128) { cut[x] = y; break; }
for (let y = BOT.cy - BOT.r - 40; y <= BOT.cy + BOT.r + 40; y++) for (let x = BOT.cx - BOT.r - 40; x <= BOT.cx + BOT.r + 40; x++) {
  const i = y * S + x, o = i * 4, dist = Math.hypot(x + 0.5 - BOT.cx, y + 0.5 - BOT.cy);
  const cover = Math.round(255 * clamp(BOT.r + 0.5 - dist));
  if (!cover) { sphere.fill(0, o, o + 4); continue; }
  const old = y < BOT.cy + 60 && (cut[x] < 0 || y < cut[x] + 36);
  if (old) { sh[i] = 1; sphere[o + 3] = cover; }
  else if (sphere[o + 3] > 250 && dist < BOT.r - 4) ss[i] = 1;
}
fill(sphere, sh, ss);

const png = (buf) => sharp(buf, { raw: { width: S, height: S, channels: 4 } }).png({ compressionLevel: 9 });
async function crop(buf, name) {
  let x0 = S, x1 = 0, y0 = S, y1 = 0;
  for (let i = 0; i < N; i++) if (buf[i * 4 + 3]) { const x = i % S, y = (i / S) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 -= 4; y0 -= 4; x1 += 4; y1 += 4;
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  await png(buf).extract({ left: x0, top: y0, width: w, height: h }).toFile(path(name));
  const pc = (v, t) => +((v / t) * 100).toFixed(4);
  console.log(name, { x: pc(x0, S), y: pc(y0, S), width: pc(w, S), origin: { x: pc(PIVOT[0] - x0, w), y: pc(PIVOT[1] - y0, h) } });
}
await crop(disc, 'disc-r7.png');
await crop(rodTop, 'rod-top-r7.png');
await crop(sphere, 'sphere-bottom-r7.png');
await png(rodBot).toFile(path('rod-bottom-r7.png'));

// Front sphere: nothing outside its circle (stray disc pixels showed once the disc turned away).
const front = await load('sphere-top-r3.png');
const fx = Math.round(0.425 * S), fy = Math.round(0.082 * S);
for (let y = 0; y < front.info.height; y++) for (let x = 0; x < front.info.width; x++) {
  const q = (y * front.info.width + x) * 4 + 3;
  front.data[q] = Math.min(front.data[q], Math.round(255 * clamp(TOP.r + 0.5 - Math.hypot(fx + x + 0.5 - TOP.cx, fy + y + 0.5 - TOP.cy))));
}
await sharp(front.data, { raw: { width: front.info.width, height: front.info.height, channels: 4 } }).png({ compressionLevel: 9 }).toFile(path('sphere-top-r7.png'));

// Previews: at rest and with the disc turned.
if (process.argv[2]) {
  for (const deg of [0, 6]) {
    const t = (deg * Math.PI) / 180, cos = Math.cos(t), sin = Math.sin(t);
    const top = await load('sphere-top-r7.png');
    const out = Buffer.alloc(N * 4);
    const over = (i, r, g, bl, al) => { const k = al / 255; out[i * 4] = r * k + out[i * 4] * (1 - k); out[i * 4 + 1] = g * k + out[i * 4 + 1] * (1 - k); out[i * 4 + 2] = bl * k + out[i * 4 + 2] * (1 - k); };
    const put = (buf) => { for (let i = 0; i < N; i++) if (buf[i * 4 + 3]) over(i, buf[i * 4], buf[i * 4 + 1], buf[i * 4 + 2], buf[i * 4 + 3]); };
    for (let i = 0; i < N; i++) out.set([24, 24, 24, 255], i * 4);
    put(sphere); put(rodBot);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = x - PIVOT[0], dy = y - PIVOT[1];
      const sx = Math.round(PIVOT[0] + dx * cos + dy * sin), sy = Math.round(PIVOT[1] - dx * sin + dy * cos);
      if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
      const q = (sy * S + sx) * 4;
      if (disc[q + 3]) over(y * S + x, disc[q], disc[q + 1], disc[q + 2], disc[q + 3]);
    }
    put(rodTop);
    const tx = Math.round(0.425 * S), ty = Math.round(0.082 * S);
    for (let y = 0; y < top.info.height; y++) for (let x = 0; x < top.info.width; x++) {
      const q = (y * top.info.width + x) * 4;
      if (top.data[q + 3]) over((ty + y) * S + tx + x, top.data[q], top.data[q + 1], top.data[q + 2], top.data[q + 3]);
    }
    await png(out).resize(1400).toFile(`${process.argv[2]}/tilt-${deg}.png`);
  }
}
