/**
 * ONE-OFF migration of the blog from the WordPress REST API to src/content/blog/*.md (block B0).
 * Not part of the build. Needs turndown, turndown-plugin-gfm and cheerio, which are NOT project
 * dependencies — install them in a temp folder and point TOOLS_DIR at it:
 *
 *   TOOLS_DIR=/path/to/tmp node scripts/migrate-blog.mjs
 *
 * - HTML → Markdown (headings, lists, links, tables, blockquotes); images are downloaded to
 *   src/assets/images/blog/<slug>/ (largest original, not the `-WxH` thumbnail) and referenced by
 *   relative path, so `astro:assets` optimises them.
 * - Headings: no H1, first heading is H2, no skipped levels (levels are re-derived from the
 *   nesting of the source). Every change is printed and written to scripts/migrate-blog.report.json.
 * - Empty alts are generated from the file name and reported.
 * - Frontmatter keeps the SEO values of the previous stubs (seoTitle / description → seoDescription);
 *   they are reviewed by hand afterwards.
 */
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const toolsDir = process.env.TOOLS_DIR;
if (!toolsDir) throw new Error('Set TOOLS_DIR to a folder with turndown, turndown-plugin-gfm and cheerio installed');
const require = createRequire(path.join(toolsDir, 'x.js'));
const TurndownService = require('turndown');
const { gfm } = require('turndown-plugin-gfm');
const cheerio = require('cheerio');

const ROOT = path.resolve(import.meta.dirname, '..');
const API = 'https://varti-studio.com/wp-json/wp/v2/posts?per_page=100';
const WANTED = [
  'top-10-common-mistakes-in-mobile-app-design',
  'ultimate-guide-to-mobile-app-design',
  'how-to-create-an-online-store-a-comprehensive-guide',
  'how-to-create-a-one-page-website',
  'how-to-design-a-logo-from-start-to-finish-complete-guide',
  'case-study-varti-studio-identity-and-website-design',
  'color-in-web-design-psychology-of-color-and-its-impact-on-consumer-behavior',
  'design-and-startup-culture-how-design-helps-startups-grow',
  'responsive-design-vs-adaptive-design-whats-the-difference',
];

const decode = (s) =>
  cheerio.load(`<p>${s}</p>`).text().replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
const yaml = (s) => JSON.stringify(s);
const humanize = (file) =>
  decode(file.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').replace(/\b\d+\b/g, ''))
    .replace(/^\w/, (c) => c.toUpperCase());

/** `name-1024x455.webp` / `name-scaled.jpg` → original `name.webp` / `name.jpg`. */
const originalUrl = (src) => src.replace(/-scaled(?=\.\w+$)/, '').replace(/-\d+x\d+(?=\.\w+$)/, '');

async function download(url, dest) {
  for (const candidate of [originalUrl(url), url]) {
    const res = await fetch(candidate);
    if (res.ok) {
      await writeFile(dest, Buffer.from(await res.arrayBuffer()));
      return candidate;
    }
  }
  throw new Error(`Cannot download ${url}`);
}

const posts = await (await fetch(API)).json();
const report = [];

for (const slug of WANTED) {
  const post = posts.find((p) => p.slug === slug);
  if (!post) throw new Error(`Post "${slug}" not in the API`);
  const log = { slug, headingChanges: [], altGenerated: [], images: [], notes: [] };

  const $ = cheerio.load(`<div id="root">${post.content.rendered}</div>`, null, false);
  const root = $('#root');

  // --- headings: re-derive levels from the nesting (no H1, no skips) ---
  const stack = [];
  root.find('h1,h2,h3,h4,h5,h6').each((_, el) => {
    const orig = Number(el.tagName[1]);
    while (stack.length && stack[stack.length - 1] >= orig) stack.pop();
    stack.push(orig);
    const level = stack.length + 1;
    let text = decode($(el).html());
    const fixed = text.replace(/^H[1-6]\s+/, '');
    if (fixed !== text) log.notes.push(`heading text "${text}" → "${fixed}" (stray "H3" prefix)`);
    text = fixed;
    if (level !== orig) log.headingChanges.push(`h${orig} → h${level}: ${text}`);
    $(el).replaceWith(`<h${level}>${text}</h${level}>`);
  });

  // --- images ---
  const dir = path.join(ROOT, 'src/assets/images/blog', slug);
  await mkdir(dir, { recursive: true });
  const used = new Set();
  const imgs = root.find('img').toArray();
  for (const el of imgs) {
    const src = $(el).attr('src');
    if (!src) continue;
    let file = decodeURIComponent(path.basename(new URL(originalUrl(src)).pathname)).replace(/[^\w.-]+/g, '-');
    file = file.toLowerCase();
    if (used.has(file)) file = file.replace(/(\.\w+)$/, `-${used.size}$1`);
    used.add(file);
    const from = await download(src, path.join(dir, file));
    let alt = decode($(el).attr('alt') ?? '');
    if (!alt) {
      alt = humanize(file);
      log.altGenerated.push(`${file} → "${alt}"`);
    }
    log.images.push({ file, from, alt });
    $(el).replaceWith(`<img src="../../assets/images/blog/${slug}/${file}" alt="${alt.replace(/"/g, '&quot;')}">`);
  }

  // --- unwrap WP wrappers, internal links → relative ---
  root.find('figure').each((_, el) => {
    const f = $(el);
    const cap = f.find('figcaption').text().trim();
    const inner = f.find('img').toArray().map((i) => $.html(i)).join('');
    f.replaceWith(`<p>${inner}</p>${cap ? `<p><em>${cap}</em></p>` : ''}`);
  });
  root.find('a[href]').each((_, el) => {
    const href = $(el).attr('href');
    const m = href.match(/^https?:\/\/(?:www\.)?varti-studio\.com(\/[^#?]*)?([#?].*)?$/);
    if (m) $(el).attr('href', (m[1] ?? '/').replace(/\/+$/, '') + (m[2] ?? '') || '/');
  });

  const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced', emDelimiter: '*' });
  td.use(gfm);
  td.addRule('img', {
    filter: 'img',
    replacement: (_c, node) => `![${node.getAttribute('alt') ?? ''}](${node.getAttribute('src')})`,
  });
  let md = td.turndown(root.html()).replace(/ /g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  md = md.replace(/^(#{2,6}) +/gm, '$1 ');

  const prev = await readFile(path.join(ROOT, 'src/content/blog', `${slug}.md`), 'utf8');
  const keep = (key) => prev.match(new RegExp(`^${key}: (.*)$`, 'm'))?.[1] ?? '""';
  const fm = [
    '---',
    `title: ${yaml(decode(post.title.rendered))}`,
    `slug: ${slug}`,
    `date: ${post.date}+00:00`,
    `updated: ${post.modified}+00:00`,
    `excerpt: ${yaml(decode(post.excerpt.rendered))}`,
    'category: Design',
    `cover: ../../assets/images/blog/${slug}/${log.images[0]?.file ?? 'TODO'}`,
    `coverAlt: ${yaml(log.images[0]?.alt ?? 'TODO')}`,
    'topArticle: false',
    `seoTitle: ${keep('seoTitle')}`,
    `seoDescription: ${keep('description')}`,
    'author: Varti Studio',
    '---',
    '',
  ].join('\n');
  await writeFile(path.join(ROOT, 'src/content/blog', `${slug}.md`), `${fm}\n${md}\n`);
  report.push(log);
  console.log(`✔ ${slug}: ${log.images.length} images, ${log.headingChanges.length} heading changes, ${log.altGenerated.length} alts generated`);
}

await writeFile(path.join(ROOT, 'scripts/migrate-blog.report.json'), JSON.stringify(report, null, 2));
