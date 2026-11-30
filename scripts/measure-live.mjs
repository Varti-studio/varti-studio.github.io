// One-off measurement of the live site (computed styles + geometry) for design reference.
// Usage: node scripts/measure-live.mjs [shotsDir]   (needs Chrome and Node 22; no dependencies)
// Output: docs/live-reference/data/<page>.json
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// ORIGIN / OUT env vars point the same measurement at a local build for comparison.
const ORIGIN = process.env.ORIGIN ?? 'https://varti-studio.com';
const PAGES = {
  home: '/',
  'about-us': '/about-us',
  service: '/website-design-services',
  projects: '/projects',
  case: '/projects/healhub',
  blog: '/blog',
  article: '/how-to-create-a-one-page-website',
  contacts: '/contacts',
  legal: '/privacy-policy',
  '404': '/this-page-does-not-exist',
};
const VIEWPORTS = [
  { w: 375, h: 812 },
  { w: 768, h: 1024 },
  { w: 1024, h: 768 },
  { w: 1440, h: 900 },
  { w: 1920, h: 1080 },
];
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = process.env.OUT ?? 'docs/live-reference/data';
const SHOTS = process.argv[2];
const PORT = 9333;

// Runs inside the page.
function extract() {
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'BR', 'HEAD', 'META', 'LINK', 'TEMPLATE']);
  const round = (n) => Math.round(n * 10) / 10;
  const sig = (el) => {
    const cls = [...el.classList]
      .filter((c) => !/^(slick-(active|current|center|slide|initialized|slider)|aos-|active|is-)/.test(c))
      .slice(0, 3);
    return el.tagName.toLowerCase() + cls.map((c) => '.' + c).join('');
  };
  const path = (el) => {
    const parts = [];
    for (let n = el; n && n !== document.body && parts.length < 3; n = n.parentElement) parts.unshift(sig(n));
    return parts.join(' > ');
  };
  const sectionOf = (el) => {
    const s = el.closest('section, header, footer, [class*="section-"]');
    return s ? sig(s) : 'page';
  };
  const px = (v) => (v === '0px' || v === 'normal' || v === 'none' || v === 'auto' ? undefined : v);
  const four = (cs, prop, suffix = '') => {
    const v = ['Top', 'Right', 'Bottom', 'Left'].map((s) => cs[prop + s + suffix]);
    return v.every((x) => x === '0px') ? undefined : v.join(' ');
  };
  const seen = new Map();
  const items = [];
  for (const el of document.body.querySelectorAll('*')) {
    if (SKIP.has(el.tagName) || el.closest('.slick-cloned, svg *, #wpadminbar, noscript')) continue;
    const key = `${sectionOf(el)} | ${path(el)}`;
    const n = seen.get(key) ?? 0;
    seen.set(key, n + 1);
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (cs.display === 'none' || cs.visibility === 'hidden' || r.width < 1 || r.height < 1) continue;
    const text = [...el.childNodes]
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    const media = /^(IMG|VIDEO|IFRAME|CANVAS|PICTURE)$/i.test(el.tagName) || el.tagName.toLowerCase() === 'svg';
    const control = /^(A|BUTTON|INPUT|TEXTAREA|SELECT|LABEL|LI|UL|OL|SECTION|HEADER|FOOTER|NAV|FORM|H[1-6]|P)$/.test(el.tagName);
    const box = {
      padding: four(cs, 'padding'),
      margin: four(cs, 'margin'),
      gap: px(cs.rowGap) || px(cs.columnGap) ? `${cs.rowGap} / ${cs.columnGap}` : undefined,
      radius: px(cs.borderRadius),
      border: four(cs, 'border', 'Width') ? `${four(cs, 'border', 'Width')} ${cs.borderTopStyle} ${cs.borderTopColor}` : undefined,
      background: cs.backgroundColor === 'rgba(0, 0, 0, 0)' ? undefined : cs.backgroundColor,
      backgroundImage: cs.backgroundImage === 'none' ? undefined : cs.backgroundImage.slice(0, 160),
      shadow: px(cs.boxShadow),
    };
    const boxed = Object.values(box).some(Boolean);
    if (!text && !media && !control && !boxed) continue;

    const item = {
      key: `${key} #${n}`,
      section: sectionOf(el),
      tag: el.tagName.toLowerCase(),
      x: round(r.left + scrollX),
      y: round(r.top + scrollY),
      w: round(r.width),
      h: round(r.height),
      ...Object.fromEntries(Object.entries(box).filter(([, v]) => v)),
    };
    const field = /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
    if (text || field) {
      item.text = text.slice(0, 60);
      // Rect of the glyphs themselves: element boxes differ between markups, text does not.
      const rects = [...el.childNodes]
        .filter((n) => n.nodeType === 3 && n.textContent.trim())
        .flatMap((n) => {
          const range = document.createRange();
          range.selectNodeContents(n);
          return [...range.getClientRects()].filter((c) => c.width > 0);
        });
      if (rects.length) {
        const left = Math.min(...rects.map((c) => c.left));
        item.ink = {
          x: round(left + scrollX),
          y: round(Math.min(...rects.map((c) => c.top)) + scrollY),
          w: round(Math.max(...rects.map((c) => c.right)) - left),
        };
      }
      item.font = {
        family: cs.fontFamily.split(',')[0].replace(/["']/g, ''),
        size: cs.fontSize,
        weight: cs.fontWeight,
        style: cs.fontStyle,
        lineHeight: cs.lineHeight,
        letterSpacing: cs.letterSpacing,
        transform: cs.textTransform,
        decoration: cs.textDecorationLine,
        align: cs.textAlign,
        color: cs.color,
        textShadow: cs.textShadow,
      };
    }
    if (media) item.src = (el.currentSrc || el.src || '').split('/').pop() || undefined;
    if (cs.position === 'fixed' || cs.position === 'absolute') item.position = cs.position;
    items.push(item);
  }

  // Stylesheet rules that computed styles cannot show: states, transitions, breakpoints.
  const states = [];
  const queries = new Set();
  const walk = (rules, media) => {
    for (const rule of rules) {
      if (rule.media && rule.cssRules) {
        queries.add(rule.media.mediaText);
        walk(rule.cssRules, rule.media.mediaText);
      } else if (rule.selectorText && /:(hover|focus|active)/.test(rule.selectorText)) {
        states.push((media ? `@media ${media} ` : '') + rule.cssText);
      }
    }
  };
  const sheets = [];
  for (const sheet of document.styleSheets) {
    if (!/\/themes\//.test(sheet.href ?? '')) continue;
    sheets.push(sheet.href.split('/').pop());
    try { walk(sheet.cssRules); } catch { /* cross-origin */ }
  }
  return {
    title: document.title,
    pageWidth: document.documentElement.scrollWidth,
    pageHeight: document.documentElement.scrollHeight,
    fonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight} ${f.style}`),
    items,
    sheets,
    states,
    queries: [...queries],
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'measure-'))}`,
  '--hide-scrollbars',
  '--mute-audio',
  '--no-first-run',
  'about:blank',
], { stdio: 'ignore' });

async function connect() {
  for (let i = 0; i < 50; i++) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
      const page = targets.find((t) => t.type === 'page');
      if (page) return new WebSocket(page.webSocketDebuggerUrl);
    } catch { /* not up yet */ }
    await sleep(200);
  }
  throw new Error('Chrome did not start');
}

const ws = await connect();
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map();
ws.addEventListener('message', ({ data }) => {
  const msg = JSON.parse(data);
  if (!pending.has(msg.id)) return;
  const { resolve, reject } = pending.get(msg.id);
  pending.delete(msg.id);
  msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    pending.set(++id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
const evaluate = async (expression) => {
  const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
  return result.value;
};

mkdirSync(OUT, { recursive: true });
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
await send('Page.enable');
await send('Network.enable');
// Reduced motion keeps scroll-reveal and count-up of the local build from skewing the numbers.
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
// Keep these visits out of the studio's analytics.
await send('Network.setBlockedURLs', { urls: ['*googletagmanager*', '*google-analytics*', '*clarity.ms*', '*facebook.net*', '*hotjar*'] });

try {
  for (const [name, url] of Object.entries(PAGES)) {
    const result = { url: ORIGIN + url, measured: new Date().toISOString().slice(0, 10), viewports: {} };
    for (const { w, h } of VIEWPORTS) {
      const mobile = w < 661;
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
      await send('Emulation.setTouchEmulationEnabled', { enabled: mobile });
      await send('Page.navigate', { url: ORIGIN + url });
      for (let i = 0; i < 100; i++) {
        await sleep(300);
        if ((await evaluate('document.readyState').catch(() => '')) === 'complete') break;
      }
      await evaluate(`(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
          scrollTo(0, y); await new Promise((r) => setTimeout(r, 80));
        }
        scrollTo(0, 0);
        await document.fonts.ready;
        await new Promise((r) => setTimeout(r, 2500));
      })()`);
      result.viewports[w] = await evaluate(`(${extract})()`);
      console.log(name, w, result.viewports[w].items.length, 'elements, height', result.viewports[w].pageHeight);
      if (SHOTS && (w === 1440 || w === 375)) {
        const height = Math.min(result.viewports[w].pageHeight, 12000);
        const shot = await send('Page.captureScreenshot', {
          format: 'jpeg', quality: 60, captureBeyondViewport: true,
          clip: { x: 0, y: 0, width: w, height, scale: w === 1440 ? 0.5 : 1 },
        });
        writeFileSync(join(SHOTS, `${name}-${w}.jpg`), Buffer.from(shot.data, 'base64'));
      }
    }
    writeFileSync(join(OUT, `${name}.json`), JSON.stringify(result, null, 1));
  }
} finally {
  ws.close();
  chrome.kill();
}
