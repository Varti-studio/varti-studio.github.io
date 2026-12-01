/**
 * ONE-OFF import of the 10 case studies from the WordPress REST API (block P4b). Not part of the
 * build. Re-runnable: downloads are skipped when the file exists, MDX files are regenerated.
 *
 *   node scripts/import-cases.mjs [--refresh]
 *
 * - `content.rendered` → MDX in src/content/projects/<slug>.mdx; the frontmatter (P0 / P5) of the
 *   existing entry is kept as is.
 * - Images → src/assets/images/cases/<slug>/ (imported, so astro:assets processes them). The live
 *   phone versions (`<source media>` and `.show-mobile` blocks) are kept: on desktop that text is
 *   part of the artwork.
 * - Alt texts are hand-written in scripts/import-cases.alts.json ("<slug>/<file>": "alt";
 *   "" = decorative). Missing entries are listed at the end.
 * - GIF → mp4 + webm + poster (needs ffmpeg: FFMPEG env var, PATH or Python's imageio_ffmpeg;
 *   without it the GIF stays an <img> and is reported). Vimeo iframes → poster + click-to-load.
 * - The ending blocks of the old pages (thank-you artwork, "View on Behance", contact CTA) are not
 *   transferred: `CaseOutro` provides them.
 * - HTML parser: `ultrahtml` (installed with Astro, no extra dependency).
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'ultrahtml';
import sharp from 'sharp';

sharp.cache(false); // Windows: no open handles on files we delete later
const ROOT = path.resolve(import.meta.dirname, '..');
const API = 'https://varti-studio.com/wp-json/wp/v2/projects?per_page=100';
const SLUGS = [
  'neobank-2', 'healhub', 'coinex', 'design-system', 'pitch-decks',
  'brandbook', 'logofolio-2', 'bookish', 'watch-store-2', 'clareo',
];
/** Bodies built by hand after the live layout: media and report only, the MDX is left alone. */
const HAND_BUILT = new Set(['neobank-2', 'healhub', 'coinex', 'design-system', 'pitch-decks', 'brandbook', 'logofolio-2', 'bookish', 'watch-store-2', 'clareo']);
const ALTS_FILE = path.join(ROOT, 'scripts/import-cases.alts.json');
const REPORT_FILE = path.join(ROOT, 'scripts/import-cases.report.json');
const REFRESH = process.argv.includes('--refresh');

const alts = existsSync(ALTS_FILE) ? JSON.parse(await readFile(ALTS_FILE, 'utf8')) : {};

/* ---------------------------------------------------------------- helpers */

function findFfmpeg() {
  const tries = [
    () => process.env.FFMPEG,
    () => (execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }), 'ffmpeg'),
    () => execFileSync('python', ['-c', 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())']).toString().trim(),
  ];
  for (const t of tries) {
    try {
      const found = t();
      if (found) return found;
    } catch {}
  }
  return null;
}
const FFMPEG = findFfmpeg();

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…' };
const decode = (s) =>
  s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1)));
    return ENTITIES[e] ?? m;
  });

const classes = (n) => (n.attributes?.class ?? '').split(/\s+/).filter(Boolean);
const has = (n, c) => classes(n).includes(c);
const find = (n, pred, out = []) => {
  if (pred(n)) out.push(n);
  for (const c of n.children ?? []) find(c, pred, out);
  return out;
};
const textOf = (n) => {
  if (n.type === 2) return decode(n.value);
  if (n.type !== 1 && n.type !== 0) return '';
  if (['script', 'style', 'svg'].includes(n.name)) return '';
  const inner = (n.children ?? []).map(textOf).join('');
  return n.name === 'br' ? ' ' : /^(p|h\d|li|div|cite|figure|a)$/.test(n.name ?? '') ? ` ${inner} ` : inner;
};
const clean = (s) => s.replace(/\s+/g, ' ').trim();
export const countWords = (s) => (clean(s).match(/[\p{L}\p{N}]+(?:[’'.,&-][\p{L}\p{N}]+)*[%+]?/gu) ?? []).length;

/** Text → MDX-safe Markdown text. */
const esc = (s) => s.replace(/[\\`*_{}<>[\]#|~]/g, (c) => (c === '<' ? '&lt;' : c === '>' ? '&gt;' : `\\${c}`));
const attr = (s) => JSON.stringify(s);

/** Inline content (text, strong, em, links, line breaks → space). */
function inline(n) {
  if (n.type === 2) return esc(decode(n.value).replace(/\s+/g, ' '));
  if (n.type !== 1) return '';
  if (n.name === 'br') return ' ';
  if (['script', 'svg', 'img', 'figure', 'picture'].includes(n.name)) return '';
  let inner = (n.children ?? []).map(inline).join('');
  if (has(n, 'slash')) return ` ${inner.trim()} `;
  const wrap = (mark) => {
    const t = inner.trim();
    if (!t) return inner;
    return `${/^\s/.test(inner) ? ' ' : ''}<${mark}>${t}</${mark}>${/\s$/.test(inner) ? ' ' : ''}`;
  };
  if (n.name === 'strong' || n.name === 'b') return ` ${wrap('strong')} `;
  if (n.name === 'em' || n.name === 'i') return wrap('em');
  if (n.name === 'a' && /^https?:|^\//.test(n.attributes.href ?? '')) return `[${inner.trim()}](${n.attributes.href})`;
  return inner;
}
const inlineText = (n) =>
  clean((n.children ?? []).map(inline).join(''))
    .replace(/ ([,.;:!?’”)])/g, '$1')
    .replace(/(<\/strong>) (?=[,.;:!?’”])/g, '$1')
    .replace(/([“‘(]) (?=<strong>)/g, '$1');

/* ---------------------------------------------------------------- media */

const originalUrl = (u) => u.replace(/-\d+x\d+(?=\.\w+$)/, '');

async function fetchFile(url, dest) {
  if (!REFRESH && existsSync(dest)) return true;
  const res = await fetch(url);
  if (!res.ok) return false;
  await writeFile(dest, Buffer.from(await res.arrayBuffer()));
  return true;
}

class Case {
  constructor(slug) {
    this.slug = slug;
    this.imports = new Map(); // import line target → identifier
    this.components = new Set();
    this.media = []; // { file, url }
    this.figures = []; // { file, mobile, alt }
    this.names = new Map(); // url → file name
    this.headingStack = [];
    this.headingChanges = [];
    this.dropped = [];
    this.simplified = new Set();
    this.videos = [];
    this.missingAlt = [];
    this.imgDir = path.join(ROOT, 'src/assets/images/cases', slug);
    this.videoDir = path.join(ROOT, 'src/assets/video/cases', slug);
  }

  ident(target, prefix) {
    if (!this.imports.has(target)) this.imports.set(target, `${prefix}${this.imports.size + 1}`);
    return this.imports.get(target);
  }

  async image(rawUrl) {
    const url = rawUrl.trim(); // one source URL has a trailing space
    if (this.names.has(url)) return this.names.get(url);
    let name = path.basename(new URL(url).pathname).toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
    const taken = new Set(this.names.values());
    while (taken.has(name)) name = name.replace(/(\.\w+)$/, '-b$1');
    await mkdir(this.imgDir, { recursive: true });
    const dest = path.join(this.imgDir, name);
    if (!(await fetchFile(url, dest))) throw new Error(`${this.slug}: cannot download ${url}`);
    this.names.set(url, name);
    this.media.push({ file: name, url });
    return name;
  }

  asset(name) {
    return this.ident(`../../assets/images/cases/${this.slug}/${name}`, 'img');
  }

  alt(name) {
    const key = `${this.slug}/${name}`;
    if (!(key in alts)) this.missingAlt.push(name);
    return alts[key] ?? '';
  }

  /** <Figure>: desktop file + optional phone file; icons keep their natural size. */
  async figure(desktopUrl, mobileUrl, { displayWidth } = {}) {
    const file = await this.image(desktopUrl);
    const meta = await sharp(path.join(this.imgDir, file)).metadata();
    const isIcon = file.endsWith('.svg') && meta.width <= 200;
    const mobile = mobileUrl && mobileUrl !== desktopUrl ? await this.image(mobileUrl) : null;
    this.components.add('Figure');
    this.figures.push({ file, mobile, alt: isIcon ? '' : (alts[`${this.slug}/${file}`] ?? '') });
    const props = [`src={${this.asset(file)}}`];
    if (mobile) props.push(`mobile={${this.asset(mobile)}}`);
    props.push(`alt=${isIcon ? '""' : `{${attr(this.alt(file))}}`}`);
    if (isIcon) props.push('icon');
    if (displayWidth) props.push(`width={${displayWidth}}`);
    return `<Figure ${props.join(' ')} />`;
  }

  async gif(url) {
    const file = await this.image(url);
    const src = path.join(this.imgDir, file);
    const base = file.replace(/\.gif$/, '');
    if (!FFMPEG) {
      this.videos.push({ source: file, result: 'TODO: GIF kept as <img> (no ffmpeg)' });
      this.components.add('Figure');
      return `{/* TODO: convert to mp4/webm */}\n<Figure src={${this.asset(file)}} alt={${attr(this.alt(file))}} />`;
    }
    await mkdir(this.videoDir, { recursive: true });
    const mp4 = path.join(this.videoDir, `${base}.mp4`);
    const webm = path.join(this.videoDir, `${base}.webm`);
    const poster = `${base}-poster.jpg`;
    const even = 'scale=trunc(iw/2)*2:trunc(ih/2)*2';
    const run = (args) => execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', src, ...args]);
    if (REFRESH || !existsSync(mp4)) {
      run(['-vf', even, '-c:v', 'libx264', '-crf', '20', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', mp4]);
    }
    if (REFRESH || !existsSync(webm)) {
      run(['-vf', even, '-c:v', 'libvpx-vp9', '-crf', '32', '-b:v', '0', '-pix_fmt', 'yuv420p', '-an', webm]);
    }
    const info = await sharp(src).metadata();
    // Poster = a frame from the second half (the first frames are almost empty).
    const page = Math.floor((info.pages ?? 1) * 0.6);
    const flat = await sharp(src, { page }).flatten({ background: '#181818' }).jpeg({ quality: 86 }).toBuffer();
    await writeFile(path.join(this.imgDir, poster), flat);
    // The GIF itself is not shipped.
    this.media.find((m) => m.file === file).converted = true;
    await rm(src);
    return this.video(base, ['webm', 'mp4'], poster, info.width, info.pageHeight ?? info.height, file);
  }

  video(base, types, poster, width, height, source) {
    this.components.add('Video');
    const sources = types.map((t) => {
      const id = this.ident(`../../assets/video/cases/${this.slug}/${base}.${t}?url`, 'video');
      return `{ src: ${id}, type: 'video/${t}' }`;
    });
    this.videos.push({ source, result: `<video> ${types.join(' + ')} + poster` });
    return `<Video sources={[${sources.join(', ')}]} poster={${this.asset(poster)}} width={${width}} height={${height}} label={${attr(this.alt(source))}} />`;
  }

  async videoFile(node) {
    const url = node.attributes.src;
    const file = path.basename(new URL(url).pathname).toLowerCase();
    const base = file.replace(/\.\w+$/, '');
    await mkdir(this.videoDir, { recursive: true });
    await mkdir(this.imgDir, { recursive: true });
    const dest = path.join(this.videoDir, file);
    if (!(await fetchFile(url, dest))) throw new Error(`cannot download ${url}`);
    const poster = `${base}-poster.jpg`;
    if (!FFMPEG) throw new Error('ffmpeg is needed for the video poster');
    execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', dest, '-frames:v', '1', '-q:v', '3', path.join(this.imgDir, poster)]);
    return this.video(base, ['mp4'], poster, Number(node.attributes.width), Number(node.attributes.height), file);
  }

  async embed(node) {
    const src = new URL(decode(node.attributes.src));
    const vimeo = src.hostname === 'player.vimeo.com' && /\/video\/(\d+)/.exec(src.pathname)?.[1];
    if (!vimeo) throw new Error(`${this.slug}: unknown iframe provider ${src.hostname}`);
    const api = `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(`https://vimeo.com/${vimeo}`)}&width=1920`;
    const info = await (await fetch(api, { headers: { Referer: 'https://varti-studio.com/' } })).json();
    await mkdir(this.imgDir, { recursive: true });
    const poster = `vimeo-${vimeo}.jpg`;
    if (!(await fetchFile(info.thumbnail_url, path.join(this.imgDir, poster)))) throw new Error(`no poster for Vimeo ${vimeo}`);
    const key = `${this.slug}/${poster}`;
    if (!(key in alts)) this.missingAlt.push(poster);
    this.components.add('Embed');
    this.videos.push({ source: `Vimeo ${vimeo}`, result: 'poster + button, iframe after click' });
    this.media.push({ file: poster, url: info.thumbnail_url, poster: true });
    const title = alts[key] || `${this.slug} video`;
    return `<Embed provider="vimeo" videoId="${vimeo}" poster={${this.asset(poster)}} title={${attr(title)}} width={${info.width}} height={${info.height}} />`;
  }

  /* -------------------------------------------------------------- blocks */

  heading(node) {
    const from = Number(node.name[1]);
    // Source headings glue sibling <span>s ("Case 1" + "[Decahedra]") — keep the words apart.
    const text = clean((node.children ?? []).map(inline).join(' '));
    if (!text) return '';
    const stack = this.headingStack;
    while (stack.length && stack.at(-1).from >= from) stack.pop();
    const to = stack.length ? Math.min(stack.at(-1).to + 1, 6) : 2;
    stack.push({ from, to });
    if (from !== to) this.headingChanges.push(`H${from} → H${to}: "${clean(textOf(node))}"`);
    return `${'#'.repeat(to)} ${text}`;
  }

  /** Live ending blocks the shared shell already has. */
  isEnding(node) {
    const all = (pred) => find(node, pred);
    if (has(node, 'section-contact-us_inner')) return 'contact CTA';
    if (node.name === 'a' && /^(view on behance|contact us)$/i.test(clean(textOf(node)))) return `button "${clean(textOf(node))}"`;
    if (node.name === 'h2' && /^thank/i.test(clean(textOf(node)))) return `heading "${clean(textOf(node))}"`;
    if (['picture', 'figure'].includes(node.name) || (node.name === 'div' && (has(node, 'block-image-responsive') || has(node, 'wp-block-image')))) {
      const imgs = all((n) => n.name === 'img');
      if (imgs.length && imgs.every((i) => /thanks/i.test(path.basename(i.attributes.src)))) {
        return `thank-you artwork ${path.basename(imgs[0].attributes.src)}`;
      }
    }
    return null;
  }

  async blocks(nodes) {
    const out = [];
    for (const node of nodes) {
      const md = await this.block(node);
      if (md) out.push(md);
    }
    return out.join('\n\n');
  }

  async block(node) {
    if (node.type === 2) {
      const text = clean(decode(node.value));
      return text ? esc(text) : '';
    }
    if (node.type !== 1) return '';

    const ending = this.isEnding(node);
    if (ending) {
      this.dropped.push({ what: ending, words: countWords(textOf(node)), images: find(node, (n) => n.name === 'img' || n.name === 'source').map((n) => n.attributes.src ?? n.attributes.srcset) });
      return '';
    }

    const mobileOnly = has(node, 'show-mobile');
    const desktopOnly = has(node, 'hide-mobile') && node.name !== 'br';
    if (mobileOnly || desktopOnly) {
      const bare = { ...node, attributes: { ...node.attributes, class: classes(node).filter((c) => !/-mobile$/.test(c) || !/^(show|hide)-/.test(c)).join(' ') } };
      const inner = await this.block(bare);
      if (!inner) return '';
      return `<div class="${mobileOnly ? 'only-phone' : 'only-wide'}">\n\n${inner}\n\n</div>`;
    }

    switch (node.name) {
      case 'script':
      case 'style':
      case 'svg':
      case 'br':
        return '';
      case 'h1': case 'h2': case 'h3': case 'h5': case 'h6':
        return this.heading(node);
      case 'h4': {
        const text = clean(textOf(node));
        // Big figures ("23%", "4") are values, not headings.
        if (/^\d+\s*[%+]?$/.test(text)) {
          this.headingChanges.push(`H4 → paragraph (a figure, not a heading): "${text}"`);
          return `<p class="stat">${text}</p>`;
        }
        return this.heading(node);
      }
      case 'p': {
        if (find(node, (n) => ['img', 'picture', 'iframe', 'video'].includes(n.name)).length) return this.blocks(node.children);
        const text = inlineText(node);
        return text ? text.replace(/^(\d+)\./, '$1\\.').replace(/^([-+])(?=\s)/, '\\$1') : '';
      }
      case 'ul':
      case 'ol': {
        const items = node.children.filter((c) => c.name === 'li').map(inlineText).filter(Boolean);
        return items.map((t, i) => `${node.name === 'ol' ? `${i + 1}.` : '-'} ${t}`).join('\n');
      }
      case 'blockquote': {
        const nested = find(node, (n) => n !== node && n.name === 'blockquote');
        if (nested.length) return this.blocks(node.children);
        const cite = find(node, (n) => n.name === 'cite')[0];
        const quote = node.children.filter((c) => c.name === 'p').map(inlineText).filter(Boolean);
        if (!quote.length) return '';
        if (cite) quote.push(`<cite>${inlineText(cite)}</cite>`);
        return quote.map((q) => `> ${q}`).join('\n>\n');
      }
      case 'hr':
        return '---';
      case 'a':
        return inline(node).trim();
      case 'img':
        return this.img(node);
      case 'picture':
        return this.picture(node);
      case 'figure':
        if (has(node, 'wp-block-video')) return this.videoFile(find(node, (n) => n.name === 'video')[0]);
        return this.blocks(node.children);
      case 'video':
        return this.videoFile(node);
      case 'iframe':
        return this.embed(node);
    }

    // Artwork and text made for the old light bands (dark type, unreadable on the dark page).
    if (has(node, 'clareo-bg') || has(node, 'watchstore-bg')) {
      this.simplified.add('light section bands → plain white panel (their artwork has dark text)');
      const inner = await this.blocks(node.children);
      return `<div class="light-band">

${inner}

</div>`;
    }

    if (has(node, 'services_process-tabs')) {
      this.simplified.add('process tabs (6 steps) → numbered list');
      const items = find(node, (n) => has(n, 'tab-item')).map((t) => clean(textOf(find(t, (n) => n.name === 'h4')[0])));
      return items.map((t, i) => `${i + 1}. ${esc(t)}`).join('\n');
    }
    if (has(node, 'wp-block-columns')) {
      const cols = [];
      for (const col of node.children.filter((c) => c.type === 1 && has(c, 'wp-block-column'))) {
        const stack = this.headingStack.map((h) => ({ ...h }));
        const inner = await this.blocks(col.children);
        this.headingStack = stack.length ? stack : this.headingStack;
        if (inner) cols.push(`<div>\n\n${inner}\n\n</div>`);
      }
      if (!cols.length) return '';
      this.components.add('Columns');
      if (has(node, 'block-columns-arrow')) this.simplified.add('arrow step columns → plain columns (arrow kept as a small icon)');
      if (has(node, 'block-columns-stats')) this.simplified.add('statistics row → plain columns');
      if (has(node, 'block-columns-lists')) this.simplified.add('two-list "UX / UI part" block → plain columns');
      return `<Columns count={${cols.length}}>\n\n${cols.join('\n\n')}\n\n</Columns>`;
    }

    if (has(node, 'block-persona')) this.simplified.add('persona card (photo beside text) → photo, then text');
    if (has(node, 'block-persona-watchstore')) this.simplified.add('phone persona cards → plain text');
    if (has(node, 'block-image-text-row')) this.simplified.add('image + text rows (side by side, alternating) → title, text, picture in one column');
    if (has(node, 'block-mobile-scroll-h')) this.simplified.add('phone sideways-scrolling images → scaled to the screen width');
    if (has(node, 'block-greybgsingle')) this.simplified.add('grey "Social Media" band → no background');
    if (classes(node).some((c) => /^(watchstore-bg-|choosingbook-bg)/.test(c))) this.simplified.add('decorative section backgrounds / floating pictures → none, pictures in the flow');
    if (has(node, 'block-heading-flex')) this.simplified.add('title + text side by side → stacked');

    return this.blocks(node.children ?? []);
  }

  async img(node) {
    const url = node.attributes.src;
    if (/\.gif$/i.test(url)) return this.gif(url);
    const shown = /-(\d+)x\d+\.\w+$/.exec(url);
    if (shown) return this.figure(originalUrl(url), null, { displayWidth: Number(shown[1]) });
    return this.figure(url);
  }

  async picture(node) {
    const sources = node.children.filter((c) => c.name === 'source');
    const img = node.children.find((c) => c.name === 'img');
    const wide = sources.find((s) => /min-width:\s*661/.test(s.attributes.media ?? ''))?.attributes.srcset;
    const phone = sources.find((s) => /min-width:\s*180/.test(s.attributes.media ?? ''))?.attributes.srcset;
    return this.figure(wide ?? img.attributes.src, phone);
  }
}

/* ---------------------------------------------------------------- run */

const res = await fetch(API);
if (!res.ok) throw new Error(`API ${res.status}`);
const projects = await res.json();
const report = {};

for (const slug of SLUGS) {
  const project = projects.find((p) => p.slug === slug);
  if (!project) throw new Error(`API: no project "${slug}"`);
  const doc = parse(project.content.rendered);
  const c = new Case(slug);

  // `br.hide-mobile` etc. are handled inline; block wrappers come from `block()`.
  const body = await c.blocks(doc.children);

  const mdxFile = path.join(ROOT, `src/content/projects/${slug}.mdx`);
  const mdFile = path.join(ROOT, `src/content/projects/${slug}.md`);
  const current = await readFile(existsSync(mdFile) ? mdFile : mdxFile, 'utf8');
  const frontmatter = /^---\r?\n[\s\S]*?\r?\n---/.exec(current)[0].replace(/\r\n/g, '\n');

  const imports = [
    ...[...c.components].sort().map((name) => `import ${name} from '../../components/ui/Case${name}.astro';`),
    ...[...c.imports].map(([target, id]) => `import ${id} from '${target}';`),
  ];
  const note = '{/* Imported by scripts/import-cases.mjs (block P4b) — a re-run overwrites the body. */}';
  if (!HAND_BUILT.has(slug)) await writeFile(mdxFile, `${frontmatter}\n\n${imports.join('\n')}\n\n${note}\n\n${body}\n`);
  if (existsSync(mdFile)) await rm(mdFile);

  const sourceImages = new Set(
    find(doc, (n) => n.name === 'img' || (n.name === 'source' && n.attributes.srcset)).map((n) => n.attributes.src ?? n.attributes.srcset),
  );
  report[slug] = {
    sourceWords: countWords(textOf(doc)),
    sourceImages: [...sourceImages],
    importedImages: c.media.filter((m) => !m.poster).map((m) => ({ file: m.file, url: m.url })),
    posters: c.media.filter((m) => m.poster).map((m) => m.file),
    videos: c.videos,
    figures: c.figures,
    dropped: c.dropped,
    headingChanges: c.headingChanges,
    simplified: [...c.simplified],
    missingAlt: [...new Set(c.missingAlt)],
  };
  console.log(`${slug}: ${c.media.length} files, ${c.videos.length} video, ${c.missingAlt.length} alt missing`);
}

await writeFile(REPORT_FILE, `${JSON.stringify(report, null, 2)}\n`);
if (!FFMPEG) console.warn('No ffmpeg: GIFs stay as <img> (TODO).');
