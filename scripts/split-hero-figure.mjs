/**
 * Layers of the animated hero figure (`ui/HeroFigure.astro`), cut from the flat Figma render
 * `assets/images/services/<slug>.png` into `assets/images/services/<slug>/`. Re-run after replacing
 * the render: `node scripts/split-hero-figure.mjs`.
 * - `body.png`: the full canvas without the free shapes (they touch nothing, so no retouching).
 * - `<part>.png`: each free shape alone, tight crop (found as a connected area of the alpha channel).
 * - `spheres` (figures whose spheres overlap the body): each sphere is a circle fitted to its outline against
 *   the background. The sphere in front of the disc becomes a layer and the disc surface under its lower
 *   edge is filled in from the disc around it (`BAND` px deep = the most the sphere may move away). The sphere
 *   behind the disc becomes a layer cut along the disc lower edge (found per column where the red sphere
 *   begins), so it may only move towards the disc, never out of it. Check the result: the layers composited
 *   at rest equal the render, moved they show a few px of blemish where an edge crosses a sphere outline.
 * Prints the boxes in % of the canvas → `src/data/hero-figures.ts`. `sharp` comes with Astro.
 */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const sharp = createRequire(import.meta.url)('sharp');
const dir = new URL('../src/assets/images/services/', import.meta.url);

const FIGURES = {
  'website-design-services': {
    /** Free shapes, largest first (after the body). */
    parts: ['sphere-top', 'sphere-bottom'],
  },
  'mobile-application-design': {
    parts: [],
    /** Approximate circles (canvas px), refined from the outline. */
    spheres: {
      top: { name: 'sphere-top', cx: 1741, cy: 716, r: 465 },
      bottom: { name: 'sphere-bottom', cx: 1359, cy: 2244, r: 333 },
    },
  },
};

/** How far (canvas px) the disc is filled in under the front sphere lower edge. */
const BAND = 44;

/** Padding around a cut shape: room for resampling. */
const PAD = 4;

/** Connected areas of non-transparent pixels, largest first. */
function areas(data, width, height) {
  const label = new Int32Array(width * height);
  const found = [];
  for (let start = 0; start < width * height; start++) {
    if (label[start] || data[start * 4 + 3] === 0) continue;
    const id = found.length + 1;
    const box = { id, x0: width, x1: 0, y0: height, y1: 0, size: 0 };
    const stack = [start];
    label[start] = id;
    while (stack.length) {
      const p = stack.pop();
      const x = p % width;
      const y = (p / width) | 0;
      box.size++;
      box.x0 = Math.min(box.x0, x);
      box.x1 = Math.max(box.x1, x);
      box.y0 = Math.min(box.y0, y);
      box.y1 = Math.max(box.y1, y);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const q = ny * width + nx;
          if (!label[q] && data[q * 4 + 3] > 0) {
            label[q] = id;
            stack.push(q);
          }
        }
      }
    }
    found.push(box);
  }
  return { label, found: found.sort((a, b) => b.size - a.size) };
}

/** Least-squares circle (Kåsa) through points. */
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

/** Splits `body` (RGBA bytes, edited in place) into the two sphere layers (full-canvas RGBA buffers). */
function splitSpheres(data, body, W, H, guess) {
  const N = W * H;
  const A = (i) => data[i * 4 + 3];
  // Circles from the outline against the background (alpha 60-200 near the guess).
  const fit = (g) => {
    let c = { ...g };
    for (let it = 0; it < 4; it++) {
      const pts = [];
      for (let y = Math.floor(c.cy - c.r - 20); y <= c.cy + c.r + 20; y++) {
        for (let x = Math.floor(c.cx - c.r - 20); x <= c.cx + c.r + 20; x++) {
          if (x < 0 || y < 0 || x >= W || y >= H) continue;
          const a = A(y * W + x);
          if (a < 60 || a > 200) continue;
          if (Math.abs(Math.hypot(x + 0.5 - c.cx, y + 0.5 - c.cy) - c.r) < 14) pts.push([x + 0.5, y + 0.5]);
        }
      }
      c = fitCircle(pts);
    }
    return c;
  };
  const T = fit(guess.top);
  const Bm = fit(guess.bottom);
  const dT = (x, y) => Math.hypot(x + 0.5 - T.cx, y + 0.5 - T.cy);
  const dB = (x, y) => Math.hypot(x + 0.5 - Bm.cx, y + 0.5 - Bm.cy);

  // Where the disc ends and the back sphere begins, per column: the first red pixels (g/r < 0.6),
  // median-filtered; the columns the highlight hides are extended along the nearest 80-column line.
  const x0c = Math.floor(Bm.cx - Bm.r);
  const x1c = Math.ceil(Bm.cx + Bm.r);
  const raw = [];
  for (let x = x0c; x <= x1c; x++) {
    let at = -1;
    for (let y = Math.floor(Bm.cy - Bm.r - 120); y < Bm.cy + 100 && at < 0; y++) {
      let ok = 0;
      for (let k = 0; k < 5; k++) {
        const i = (y + k) * W + x;
        if (A(i) > 200 && data[i * 4] > 80 && data[i * 4 + 1] / data[i * 4] < 0.6) ok++;
      }
      if (ok === 5) at = y;
    }
    raw.push(at);
  }
  const median = (arr, i, w) => {
    const seg = [];
    for (let k = Math.max(0, i - w); k <= Math.min(arr.length - 1, i + w); k++) if (arr[k] > 0) seg.push(arr[k]);
    seg.sort((p, q) => p - q);
    return seg.length ? seg[seg.length >> 1] : -1;
  };
  const m1 = raw.map((_, i) => median(raw, i, 15));
  const ys = m1.map((_, i) => {
    let t = 0, n = 0;
    for (let k = Math.max(0, i - 6); k <= Math.min(m1.length - 1, i + 6); k++) if (m1[k] > 0) (t += m1[k]), n++;
    return n ? t / n : -1;
  });
  const known = [];
  ys.forEach((y, i) => y > 0 && known.push([i + x0c, y]));
  const line = (pts) => {
    const n = pts.length;
    let sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (const [x, y] of pts) (sx += x), (sy += y), (sxx += x * x), (sxy += x * y);
    const b = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    return { a: (sy - b * sx) / n, b };
  };
  const left = line(known.slice(0, 80));
  const right = line(known.slice(-80));
  const firstX = known[0][0];
  const lastX = known[known.length - 1][0];
  const edgeY = (x) => {
    if (x < firstX) return left.a + left.b * x;
    if (x > lastX) return right.a + right.b * x;
    const i = Math.min(ys.length - 1, Math.max(0, Math.round(x - x0c)));
    let v = ys[i];
    for (let k = 1; v < 0 && k < ys.length; k++) v = ys[i - k] > 0 ? ys[i - k] : ys[i + k] > 0 ? ys[i + k] : -1;
    return v;
  };

  const top = Buffer.alloc(N * 4);
  const bottom = Buffer.alloc(N * 4);
  const aa = (d, r) => Math.min(1, Math.max(0, r + 0.5 - d));
  const unknown = [];
  const isU = new Uint8Array(N);
  const interior = new Uint8Array(N);
  const px = new Float32Array(N * 3);
  const putTop = (i, al) => {
    if (al <= 0) return;
    data.copy(top, i * 4, i * 4, i * 4 + 3);
    top[i * 4 + 3] = al;
  };
  // Front sphere: the part over the background goes with its own alpha; over the disc, the disc under the
  // lower rim is rebuilt (the pixel below the circle in the same column says whether the disc is there).
  for (let y = Math.floor(T.cy - T.r - 4); y <= T.cy + T.r + 4; y++) {
    for (let x = Math.floor(T.cx - T.r - 4); x <= T.cx + T.r + 4; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const i = y * W + x;
      const d = dT(x, y);
      if (d > T.r + 8) continue;
      let onDisc = false;
      if (y + 0.5 > T.cy) {
        const below = Math.round(T.cy + Math.sqrt(Math.max(0, T.r * T.r - (x + 0.5 - T.cx) ** 2))) + 4;
        onDisc = A(Math.min(H - 1, below) * W + x) > 200;
      }
      if (!onDisc && d > T.r + 1.5) continue; // outside the circle: stays in the body (no stray bits in the sphere layer)
      if (!onDisc) {
        putTop(i, A(i));
        body.fill(0, i * 4, i * 4 + 4);
      } else if (d <= T.r + 1.5) {
        putTop(i, Math.min(A(i), Math.round(255 * aa(d, T.r))));
        if (d >= T.r - BAND) {
          isU[i] = 1;
          unknown.push(i);
          const ux = (x + 0.5 - T.cx) / (d || 1);
          const uy = (y + 0.5 - T.cy) / (d || 1);
          const o = (Math.round(T.cy + uy * (T.r + 6)) * W + Math.round(T.cx + ux * (T.r + 6))) * 4;
          for (let c = 0; c < 3; c++) px[i * 3 + c] = data[o + c];
        } else interior[i] = 1;
      }
    }
  }
  // Edge pixels of the front sphere carry the disc / background colour; take the colour from just inside the
  // outline along the same ray (keeps the alpha), so no light or dark fringe is left on the silhouette.
  for (let y = Math.floor(T.cy - T.r - 4); y <= T.cy + T.r + 4; y++) {
    for (let x = Math.floor(T.cx - T.r - 4); x <= T.cx + T.r + 4; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const i = y * W + x;
      const d = dT(x, y);
      if (!top[i * 4 + 3] || d < T.r - 1.5 || d > T.r + 1.5) continue;
      const ux = (x + 0.5 - T.cx) / (d || 1);
      const uy = (y + 0.5 - T.cy) / (d || 1);
      const o = (Math.round(T.cy + uy * (T.r - 3.5)) * W + Math.round(T.cx + ux * (T.r - 3.5))) * 4;
      for (let c = 0; c < 3; c++) top[i * 4 + c] = data[o + c];
    }
  }
  // Back sphere: everything of it below the disc lower edge.
  const cap = new Uint8Array(N);
  for (let y = Math.floor(Bm.cy - Bm.r - 4); y <= Bm.cy + Bm.r + 12; y++) {
    for (let x = Math.floor(Bm.cx - Bm.r - 12); x <= Bm.cx + Bm.r + 12; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const i = y * W + x;
      if (A(i) < 1 || dB(x, y) > Bm.r + 10) continue;
      if (y > edgeY(Math.min(Math.max(x, x0c), x1c)) - 1) cap[i] = 1;
    }
  }
  // Relax the disc colour under the front sphere from the disc around it.
  const valid = (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    const i = y * W + x;
    if (isU[i]) return true;
    if (interior[i]) return false;
    return dT(x, y) > T.r + 1.5 && A(i) > 250 && !cap[i];
  };
  for (let it = 0; it < 300; it++) {
    for (const i of unknown) {
      const x = i % W;
      const y = (i / W) | 0;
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
  for (const i of unknown) {
    for (let c = 0; c < 3; c++) body[i * 4 + c] = Math.round(px[i * 3 + c]);
    body[i * 4 + 3] = 255;
  }
  for (let i = 0; i < N; i++) {
    if (!cap[i]) continue;
    data.copy(bottom, i * 4, i * 4, i * 4 + 3);
    bottom[i * 4 + 3] = A(i);
    body.fill(0, i * 4, i * 4 + 4);
  }
  // Layers composited at rest vs the render (premultiplied, 8-bit): channel values off by more than 8.
  let off = 0;
  for (let i = 0; i < N; i++) {
    const ta = top[i * 4 + 3] / 255, ba = body[i * 4 + 3] / 255, ca = bottom[i * 4 + 3] / 255;
    for (let c = 0; c < 3; c++) {
      let v = bottom[i * 4 + c] * ca;
      v = body[i * 4 + c] * ba + v * (1 - ba);
      v = top[i * 4 + c] * ta + v * (1 - ta);
      if (Math.abs(v - (data[i * 4 + c] * A(i)) / 255) > 8) off++;
    }
  }
  return { top, bottom, circles: { top: T, bottom: Bm }, off };
}

const raw = (width, height) => ({ raw: { width, height, channels: 4 } });
const percent = (value, total) => Number(((value / total) * 100).toFixed(4));

for (const [slug, { parts, spheres }] of Object.entries(FIGURES)) {
  const out = new URL(`${slug}/`, dir);
  mkdirSync(out, { recursive: true });
  const { data, info } = await sharp(fileURLToPath(new URL(`${slug}.png`, dir)))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const { label, found } = areas(data, width, height);

  const body = Buffer.from(data);
  for (const [index, name] of parts.entries()) {
    const area = found[index + 1];
    const left = area.x0 - PAD;
    const top = area.y0 - PAD;
    const w = area.x1 - area.x0 + 1 + PAD * 2;
    const h = area.y1 - area.y0 + 1 + PAD * 2;
    const cut = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = (top + y) * width + left + x;
        if (label[p] !== area.id) continue;
        data.copy(cut, (y * w + x) * 4, p * 4, p * 4 + 4);
        body.fill(0, p * 4, p * 4 + 4);
      }
    }
    await sharp(cut, raw(w, h)).png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL(`${name}-r3.png`, out)));
    console.log(slug, name, { x: percent(left, width), y: percent(top, height), width: percent(w, width), px: [w, h] });
  }
  if (spheres) {
    const split = splitSpheres(data, body, width, height, spheres);
    const round = (_, v) => (typeof v === 'number' ? Number(v.toFixed(1)) : v);
    console.log(slug, 'circles', JSON.stringify(split.circles, round), 'channel values off by >8 at rest:', split.off);
    for (const [key, buf] of [
      ['top', split.top],
      ['bottom', split.bottom],
    ]) {
      // tight crop of the layer
      let x0 = width, x1 = 0, y0 = height, y1 = 0;
      for (let i = 0; i < width * height; i++) {
        if (!buf[i * 4 + 3]) continue;
        const x = i % width;
        const y = (i / width) | 0;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
      x0 -= PAD;
      y0 -= PAD;
      x1 += PAD;
      y1 += PAD;
      await sharp(buf, raw(width, height))
        .extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
        .png({ compressionLevel: 9 })
        .toFile(fileURLToPath(new URL(`${spheres[key].name}-r3.png`, out)));
      console.log(slug, spheres[key].name, { x: percent(x0, width), y: percent(y0, height), width: percent(x1 - x0 + 1, width), px: [x1 - x0 + 1, y1 - y0 + 1] });
    }
  }
  await sharp(body, raw(width, height))
    .png({ compressionLevel: 9 })
    .toFile(fileURLToPath(new URL("body-r3.png", out)));
}
