/**
 * Completeness check of the imported case studies (block P4b). Run after `npm run build`:
 *
 *   node scripts/check-cases.mjs [alt-table.md]
 *
 * Compares each built page's case body with the live source recorded by `import-cases.mjs`:
 * words (differences over 5% are flagged) and images (every source URL must be imported, turned
 * into a video, or be a listed ending block). Optionally writes the "file → alt" table.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'ultrahtml';

const ROOT = path.resolve(import.meta.dirname, '..');
const report = JSON.parse(await readFile(path.join(ROOT, 'scripts/import-cases.report.json'), 'utf8'));
const alts = JSON.parse(await readFile(path.join(ROOT, 'scripts/import-cases.alts.json'), 'utf8'));

const countWords = (s) => (s.replace(/\s+/g, ' ').match(/[\p{L}\p{N}]+(?:[’'.,&-][\p{L}\p{N}]+)*[%+]?/gu) ?? []).length;
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s) =>
  s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) =>
    e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTITIES[e] ?? m),
  );
const find = (n, pred, out = []) => {
  if (pred(n)) out.push(n);
  for (const c of n.children ?? []) find(c, pred, out);
  return out;
};
const textOf = (n) => {
  if (n.type === 2) return decode(n.value);
  if (['script', 'style', 'svg', 'noscript', 'button'].includes(n.name)) return '';
  const inner = (n.children ?? []).map(textOf).join('');
  return n.name === 'br' ? ' ' : /^(p|h\d|li|div|cite|figure|a|blockquote|ol|ul)$/.test(n.name ?? '') ? ` ${inner} ` : inner;
};
// `-300x300` thumbnails were imported as their originals.
const base = (url) => decodeURIComponent(path.basename(url.trim())).replace(/-\d+x\d+(?=\.\w+$)/, '');

const rows = [];
for (const [slug, r] of Object.entries(report)) {
  const html = await readFile(path.join(ROOT, `dist/projects/${slug}.html`), 'utf8');
  const body = find(parse(html), (n) => /(^| )case-body( |$)/.test(n.attributes?.class ?? ''))[0];
  const words = countWords(textOf(body));
  const droppedWords = r.dropped.reduce((sum, d) => sum + d.words, 0);

  const droppedUrls = new Set(r.dropped.flatMap((d) => d.images).filter(Boolean).map(base));
  const importedUrls = new Set(r.importedImages.map((m) => base(m.url)));
  const lost = r.sourceImages.map(base).filter((u) => !importedUrls.has(u) && !droppedUrls.has(u));
  const source = new Set(r.sourceImages.map(base));
  const imported = [...source].filter((u) => importedUrls.has(u)).length;

  const pct = (a, b) => (b ? ((a - b) / b) * 100 : 0);
  rows.push({
    slug,
    words: `${r.sourceWords} → ${words}`,
    wordDiff: `${pct(words, r.sourceWords).toFixed(1)}%`,
    droppedWords,
    unexplained: words - (r.sourceWords - droppedWords),
    images: `${source.size} → ${imported}`,
    imageDiff: `${pct(imported, source.size).toFixed(1)}%`,
    ending: droppedUrls.size,
    lost: lost.join(' '),
    video: r.videos.length,
    altsOwn: r.importedImages.concat(r.posters.map((file) => ({ file }))).filter((m) => alts[`${slug}/${m.file}`]).length,
  });
}
console.table(rows);

const out = process.argv[2];
if (out) {
  const lines = ['# Case studies: file → alt (block P4b)', '', '`""` = decorative. A phone version shares the alt of its desktop file (one `<picture>`).', ''];
  for (const [slug, r] of Object.entries(report)) {
    lines.push(`## ${slug}`, '', '| File | Phone version | Alt |', '|---|---|---|');
    const seen = new Set();
    for (const f of r.figures) {
      if (seen.has(f.file + f.mobile)) continue;
      seen.add(f.file + f.mobile);
      lines.push(`| ${f.file} | ${f.mobile ?? ''} | ${f.alt ? f.alt : '`""`'} |`);
    }
    for (const v of r.videos) {
      const key = v.source.startsWith('Vimeo ') ? `vimeo-${v.source.slice(6)}.jpg` : v.source;
      lines.push(`| ${v.source} | | ${alts[`${slug}/${key}`] ?? ''} (${v.source.startsWith('Vimeo') ? 'iframe title' : 'video label'}) |`);
    }
    lines.push('');
  }
  await writeFile(path.resolve(out), lines.join('\n'));
  console.log(`alt table → ${out}`);
}
