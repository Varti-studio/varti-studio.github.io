// Turns live's vector spot art (SVG blur, which draws rings) into the file the site uses (see CLAUDE.md,
// "Spots = live"). Usage: node scripts/deband-spot.mjs <in> <out.webp> [add|over] [width] [sigma]
//   add  = drawn with `mix-blend-mode: plus-lighter` (PNG spots); over = drawn normally (SVG art).
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';

const BG = 24; // --color-black
const AMP = 0.7; // dither, peak 8-bit levels: breaks the 8-bit steps without a visible grain
function blur(src, w, h, sigma) {
  const r = Math.ceil(sigma * 3);
  const k = new Float64Array(r * 2 + 1);
  let sum = 0;
  for (let i = -r; i <= r; i++) sum += (k[i + r] = Math.exp(-(i * i) / (2 * sigma * sigma)));
  for (let i = 0; i < k.length; i++) k[i] /= sum;
  const pass = (a, dx, dy) => {
    const out = new Float32Array(a.length);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let r0 = 0, g0 = 0, b0 = 0;
        for (let i = -r; i <= r; i++) {
          const p = (Math.min(h - 1, Math.max(0, y + i * dy)) * w + Math.min(w - 1, Math.max(0, x + i * dx))) * 3;
          const f = k[i + r];
          r0 += a[p] * f; g0 += a[p + 1] * f; b0 += a[p + 2] * f;
        }
        const q = (y * w + x) * 3;
        out[q] = r0; out[q + 1] = g0; out[q + 2] = b0;
      }
    return out;
  };
  return pass(pass(src, 1, 0), 0, 1);
}

async function deband(input, { blend = 'add', width, sigma = 5 } = {}) {
  let img = sharp(input);
  if (width) img = img.resize(width);
  const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const light = new Float32Array(w * h * 3);
  for (let i = 0; i < w * h; i++) {
    const a = data[i * 4 + 3] / 255;
    for (let c = 0; c < 3; c++) {
      const col = data[i * 4 + c];
      light[i * 3 + c] = blend === 'add' ? col * a : Math.max(0, (col - BG) * a);
    }
  }
  const smooth = blur(light, w, h, sigma);
  let seed = 1; // deterministic grain: a re-run writes identical files
  const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  // 'over': alphas whose share of the page colour, 24 * (255 - A) / 255, is (almost) a whole
  // number, so every renderer lands on the same pixel.
  const whole = [];
  for (let a = 255, next = 255; a >= 0; a--) {
    const u = (BG * (255 - a)) / 255;
    if (u - Math.floor(u + 1e-9) < 0.1) next = a;
    whole[a] = next;
  }
  const out = Buffer.alloc(w * h * 4);
  const p = [0, 0, 0];
  for (let i = 0; i < w * h; i++) {
    const n = (rnd() + rnd() - 1) * AMP; // triangular, one value for R G B (no colour speckle)
    const top = Math.max(smooth[i * 3], smooth[i * 3 + 1], smooth[i * 3 + 2]);
    if (top < 0.25) continue; // fully transparent
    let A;
    if (blend === 'add') {
      for (let c = 0; c < 3; c++) {
        const v = smooth[i * 3 + c];
        p[c] = Math.max(0, Math.min(255, Math.round(v + Math.max(-v, Math.min(v, n)))));
      }
      A = Math.max(p[0], p[1], p[2]);
    } else {
      // alpha follows the smooth light (never the grain); the grain lives in the colour only
      A = whole[Math.min(255, Math.ceil(((top + AMP + 1.5) * 255) / (255 - BG)))];
      const under = Math.floor((BG * (255 - A)) / 255 + 1e-9);
      for (let c = 0; c < 3; c++) {
        const v = smooth[i * 3 + c];
        p[c] = Math.max(0, Math.min(A, Math.round(BG + v + Math.max(-v, Math.min(v, n))) - under));
      }
    }
    if (!A) continue;
    for (let c = 0; c < 3; c++) out[i * 4 + c] = Math.round((p[c] * 255) / A);
    out[i * 4 + 3] = A;
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } }).webp({ lossless: true, effort: 6 }).toBuffer({ resolveWithObject: true });
}

const [input, output, blend = 'add', width, sigma] = process.argv.slice(2);
if (!input || !output) throw new Error('Usage: node scripts/deband-spot.mjs <in> <out.webp> [add|over] [width] [sigma]');
const { data, info } = await deband(input, { blend, width: Number(width) || undefined, sigma: Number(sigma) || undefined });
writeFileSync(output, data);
console.log(`${output} ${info.width}x${info.height} ${Math.round(data.length / 1024)}KB`);
