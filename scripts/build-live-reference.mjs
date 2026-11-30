// Builds docs/live-reference/*.md from the JSON written by measure-live.mjs.
// Usage: node scripts/build-live-reference.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const ROOT = 'docs/live-reference';
const WIDTHS = [375, 768, 1024, 1440, 1920];
const pages = readdirSync(`${ROOT}/data`)
  .filter((f) => f.endsWith('.json'))
  .map((f) => ({ name: f.slice(0, -5), ...JSON.parse(readFileSync(`${ROOT}/data/${f}`, 'utf8')) }));

const n = (v) => Math.round(v * 10) / 10;
const short = (v) => String(v).replace(/-?\d+\.\d+/g, (m) => n(Number(m)));
const color = (c) =>
  short(c).replace(/rgb\((\d+), (\d+), (\d+)\)/g, (_, ...rgb) => '#' + rgb.slice(0, 3).map((x) => Number(x).toString(16).padStart(2, '0')).join(''));
const esc = (s) => String(s).replace(/\|/g, '\\|');

// "10/20/10/20" in CSS shorthand order, collapsed.
function sides(v) {
  if (!v) return '';
  const [t, r, b, l] = short(v).split(' ').map((x) => x.replace('px', ''));
  if (t === r && r === b && b === l) return t;
  if (t === b && r === l) return `${t} ${r}`;
  return `${t} ${r} ${b} ${l}`;
}

function typeStyle(f) {
  const parts = [
    f.family === 'Encode Sans Expanded' ? 'Encode' : f.family,
    // The live theme ships two Encode files: "normal" is ExtraBold, 900 is Black.
    f.family === 'Encode Sans Expanded' ? (Number(f.weight) > 500 ? '900' : '800') : f.weight,
    `${short(f.size).replace('px', '')}/${short(f.lineHeight).replace('px', '')}`,
  ];
  if (f.style !== 'normal') parts.push(f.style);
  if (f.letterSpacing !== 'normal') parts.push(`ls ${short(f.letterSpacing)}`);
  if (f.transform !== 'none') parts.push(f.transform);
  if (f.decoration !== 'none') parts.push(f.decoration);
  if (f.textShadow !== 'none') parts.push(`text-shadow ${color(f.textShadow)}`);
  parts.push(color(f.color));
  return parts.join(' ');
}

function boxStyle(i) {
  const out = [];
  if (i.padding) out.push(`pad ${sides(i.padding)}`);
  if (i.margin) out.push(`mar ${sides(i.margin)}`);
  if (i.gap) out.push(`gap ${short(i.gap)}`);
  if (i.radius) out.push(`radius ${short(i.radius)}`);
  if (i.border) out.push(`border ${color(i.border)}`);
  if (i.background) out.push(`bg ${color(i.background)}`);
  if (i.backgroundImage) out.push(`bg-image ${color(i.backgroundImage).slice(0, 90)}`);
  if (i.shadow) out.push(`shadow ${color(i.shadow)}`);
  return out.join('; ');
}

// Space above each in-flow element: distance to the lowest earlier element it does not overlap.
function spaceAbove(items) {
  const flow = items.filter((i) => !i.position && (i.text !== undefined || i.src !== undefined || i.tag === 'svg'));
  const map = new Map();
  flow.forEach((item, index) => {
    const bottoms = flow.slice(0, index).map((o) => o.y + o.h).filter((b) => b <= item.y + 0.5);
    if (bottoms.length) map.set(item.key, n(item.y - Math.max(...bottoms)));
  });
  return map;
}

const cell = (v) => (v === undefined || v === '' ? '—' : esc(v));

function table(head, rows) {
  return [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.map(cell).join(' | ')} |`)].join('\n');
}

for (const page of pages) {
  const byWidth = Object.fromEntries(
    WIDTHS.map((w) => [w, { map: new Map(page.viewports[w].items.map((i) => [i.key, i])), gaps: spaceAbove(page.viewports[w].items) }]),
  );
  // 1440 order first, then elements that only exist at other widths.
  const keys = [...new Set([1440, 375, 768, 1024, 1920].flatMap((w) => page.viewports[w].items.map((i) => i.key)))];
  const sections = new Map();
  for (const key of keys) {
    const item = WIDTHS.map((w) => byWidth[w].map.get(key)).find(Boolean);
    if (!sections.has(item.section)) sections.set(item.section, []);
    sections.get(item.section).push(key);
  }

  const md = [
    `# Live reference — ${page.name}`,
    '',
    `Source: ${page.url} · measured ${page.measured} · all values in CSS px.`,
    '',
    table(['Viewport', ...WIDTHS.map(String)], [['Page height', ...WIDTHS.map((w) => page.viewports[w].pageHeight)]]),
    '',
    'Type: `family weight size/line-height … color`. Size: `width×height @x,y` (page coordinates). Space: vertical distance to the content above. `—` = not rendered or not set.',
  ];

  for (const [section, sectionKeys] of sections) {
    md.push('', `## ${section}`);
    const at = (w, key) => byWidth[w].map.get(key);
    const label = (key) => {
      const item = WIDTHS.map((w) => at(w, key)).find(Boolean);
      const name = '`' + key.slice(key.indexOf(' | ') + 3).replace(/ #0$/, '') + '`';
      const what = item.text || item.src;
      return what ? `${name} “${what.slice(0, 36)}”` : name;
    };
    const rows = (pick) =>
      sectionKeys
        .map((key) => [key, WIDTHS.map((w) => (at(w, key) ? pick(at(w, key), w, key) : undefined))])
        .filter(([, values]) => values.some(Boolean))
        .map(([key, values]) => [label(key), ...values]);

    const type = rows((i) => i.font && i.text && typeStyle(i.font));
    if (type.length) md.push('', '### Typography', '', table(['Element', ...WIDTHS.map(String)], type));

    const size = rows((i, w, key) => {
      const gap = byWidth[w].gaps.get(key);
      return `${n(i.w)}×${n(i.h)} @${n(i.x)},${n(i.y)}${gap === undefined ? '' : ` · space ${gap}`}`;
    });
    if (size.length) md.push('', '### Size and position', '', table(['Element', ...WIDTHS.map(String)], size));

    const box = rows((i) => boxStyle(i));
    if (box.length) md.push('', '### Box styles', '', table(['Element', ...WIDTHS.map(String)], box));
  }
  writeFileSync(`${ROOT}/${page.name}.md`, md.join('\n') + '\n');
}

// Site-wide inventory of text styles at 1440 and 375.
const inventory = (w) => {
  const styles = new Map();
  for (const page of pages) {
    for (const i of page.viewports[w].items) {
      if (!i.text || !i.font || i.font.family === 'iconFont') continue;
      const key = typeStyle(i.font);
      const entry = styles.get(key) ?? { size: parseFloat(i.font.size), count: 0, uses: new Set() };
      entry.count++;
      if (entry.uses.size < 3) entry.uses.add(`${page.name}: ${i.text.slice(0, 28)}`);
      styles.set(key, entry);
    }
  }
  return table(
    ['Style', 'Uses', 'Examples'],
    [...styles].sort((a, b) => b[1].size - a[1].size || b[1].count - a[1].count).map(([k, v]) => [k, v.count, [...v.uses].join(' · ')]),
  );
};

const states = [...new Set(pages.flatMap((p) => p.viewports[1440].states))];
const queries = [...new Set(pages.flatMap((p) => p.viewports[1440].queries))];

writeFileSync(
  `${ROOT}/typography.md`,
  [
    '# Live reference — all text styles',
    '',
    '## Desktop (1440)',
    '',
    inventory(1440),
    '',
    '## Mobile (375)',
    '',
    inventory(375),
    '',
  ].join('\n'),
);
writeFileSync(
  `${ROOT}/states-and-breakpoints.md`,
  [
    '# Live reference — hover / focus / active rules and media queries',
    '',
    'Taken from the live theme stylesheets. Includes rules for elements that no measured page shows.',
    '',
    '## Media queries',
    '',
    ...queries.sort().map((q) => `- \`${q}\``),
    '',
    '## State rules',
    '',
    '```css',
    ...states,
    '```',
    '',
  ].join('\n'),
);
writeFileSync(
  `${ROOT}/README.md`,
  [
    '# Live site design reference',
    '',
    `Computed styles and geometry of https://varti-studio.com, measured ${pages[0].measured} in headless Chrome at ${WIDTHS.join(' / ')} px.`,
    '',
    '## Files',
    '',
    '- [typography.md](typography.md) — every text style, desktop and mobile',
    '- [states-and-breakpoints.md](states-and-breakpoints.md) — hover / focus rules and media queries',
    '- [comparison.md](comparison.md) — local build vs live (`node scripts/compare-live.mjs`; local data in `ours/`)',
    '',
    ...pages.map((p) => `- [${p.name}.md](${p.name}.md) — ${p.url}`),
    '- `data/*.json` — raw measurements',
    '',
    '## Reading the values',
    '',
    '- Desktop values scale with the viewport width from 1024px up; 1440 is the design frame. Below 661px the mobile layout applies.',
    '- Encode Sans Expanded is shown as the rendered face (800 ExtraBold or 900 Black), not the CSS number: the live theme registers its ExtraBold file as weight "normal".',
    '- The 1024 column still gets the live `max-width: 1024px` tablet rules (for example a 14px / 40px button); from 1025px the fluid desktop sizes apply.',
    '- Fractions such as 15.99px are the live fluid formula; read them as 16px.',
    '- Not captured: pop-ups, open menus, hidden slides and animation timing. Videos and glow images appear only as boxes.',
    '- One page per template (one service, one case study, one article, one legal page).',
    '',
    '## Regenerate',
    '',
    '```bash',
    'node scripts/measure-live.mjs',
    'node scripts/build-live-reference.mjs',
    '```',
    '',
  ].join('\n'),
);
console.log('done:', pages.map((p) => p.name).join(', '));
