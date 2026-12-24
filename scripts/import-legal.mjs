/**
 * Legal pages (block L1): live WP texts → src/content/legal/<slug>.md, unchanged.
 * One-off, re-runnable (a re-run overwrites the Markdown; frontmatter comes from META below).
 *   node scripts/import-legal.mjs          import
 *   node scripts/import-legal.mjs --check  after `npm run build`: compare words + H2 list of the
 *                                          source with the <article> of dist/<slug>.html
 * The source HTML is flat (p, h2, ul/li, a, br), so a small converter is enough (no deps).
 * The studio email is written as the token LEGAL_EMAIL (replaced from SITE.legalEmail at render).
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const API =
  'https://varti-studio.com/wp-json/wp/v2/pages?per_page=100&slug=cookies-policy,privacy-policy,terms-and-conditions&_fields=slug,title,modified,content';
const OLD_EMAIL = 'vartistudio2019@gmail.com';
const OUT = 'src/content/legal';

/** Lines the live WP theme prints under the H1 that are not in the API content (part of the text). */
const LEADS = {
  'terms-and-conditions': '<p>Please read these terms and conditions carefully before using Our Service.</p>',
};
const source = (p) => (LEADS[p.slug] ?? '') + p.content.rendered;

const META = {
  'cookies-policy': {
    seoTitle: 'Cookies Policy | Varti Studio',
    description:
      'How Varti Studio uses cookies on varti-studio.com, what types we use and how you can manage your cookie choices.',
  },
  'privacy-policy': {
    seoTitle: 'Privacy Policy | Varti Studio',
    description:
      'How Varti Studio collects, uses and protects your personal data when you use varti-studio.com or contact us.',
  },
  'terms-and-conditions': {
    seoTitle: 'Terms and Conditions | Varti Studio',
    description:
      'Terms and conditions for using the Varti Studio website and services: acknowledgment, liability, governing law and your rights.',
  },
};

const decode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/​/g, '');

/** Plain words of an HTML fragment (for the check). */
export const words = (html) =>
  decode(html.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, ' '))
    .split(/\s+/)
    .filter(Boolean);

const headings = (html) =>
  [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => decode(m[1].replace(/<[^>]+>/g, '')).trim());

/** Inline HTML → Markdown (links, line breaks, text). */
const inline = (html) =>
  decode(
    html
      .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, text) => `[${text}](${href})`)
      .replace(/<br\s*\/?>/g, '\\\n'),
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/ ?\\\n ?/g, '\\\n')
    .trim()
    .replaceAll(OLD_EMAIL, 'LEGAL_EMAIL');

const toMarkdown = (html) => {
  const blocks = [];
  for (const m of html.matchAll(/<(p|h2|ul)[^>]*>([\s\S]*?)<\/\1>/g)) {
    const [, tag, body] = m;
    if (tag === 'p') blocks.push(inline(body));
    else if (tag === 'h2') blocks.push(`## ${inline(body)}`);
    else {
      const items = [...body.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(
        (li) => `- ${inline(li[1]).replace(/\\\n/g, '\\\n  ')}`,
      );
      blocks.push(items.join('\n'));
    }
  }
  return blocks.filter(Boolean).join('\n\n') + '\n';
};

const pages = await (await fetch(API)).json();

if (process.argv.includes('--check')) {
  const { SITE_LEGAL_EMAIL = 'info@varti-studio.com' } = process.env;
  let ok = true;
  for (const p of pages) {
    const src = source(p).replaceAll(OLD_EMAIL, SITE_LEGAL_EMAIL);
    const built = readFileSync(`dist/${p.slug}.html`, 'utf8');
    const lead = built.match(/<p class="legal__lead"[^>]*>[\s\S]*?<\/p>/)?.[0] ?? '';
    const body = lead + built.match(/<div class="legal__body"[^>]*>([\s\S]*?)<\/div>\s*<\/article>/)?.[1] ?? '';
    const a = words(src);
    const b = words(body);
    const diff = [];
    for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) { diff.push(`#${i}: "${a[i]}" ≠ "${b[i]}"`); if (diff.length > 5) break; }
    const ha = headings(src).join(' | ');
    const hb = headings(body).join(' | ');
    const same = !diff.length && ha === hb;
    ok &&= same;
    console.log(`${p.slug}: source ${a.length} words / ours ${b.length}; H2 ${headings(src).length} / ${headings(body).length} ${same ? 'OK' : 'MISMATCH'}`);
    if (diff.length) console.log('  ' + diff.join('\n  '));
    if (ha !== hb) console.log(`  source: ${ha}\n  ours:   ${hb}`);
  }
  process.exit(ok ? 0 : 1);
}

mkdirSync(OUT, { recursive: true });
for (const p of pages) {
  const meta = META[p.slug];
  const fm = [
    '---',
    `title: ${JSON.stringify(decode(p.title.rendered))}`,
    `slug: ${p.slug}`,
    `seoTitle: ${JSON.stringify(meta.seoTitle)}`,
    `description: ${JSON.stringify(meta.description)}`,
    `updated: ${p.modified.slice(0, 10)}`,
    ...(LEADS[p.slug] ? [`lead: ${JSON.stringify(words(LEADS[p.slug]).join(' '))}`] : []),
    '---',
    '',
  ].join('\n');
  writeFileSync(`${OUT}/${p.slug}.md`, fm + toMarkdown(p.content.rendered));
  console.log(`${p.slug}: ${words(source(p)).length} words, ${headings(source(p)).length} H2, email ×${source(p).split(OLD_EMAIL).length - 1}`);
}
