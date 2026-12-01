/**
 * Tool / technology icons for the service pages (block S3: `sections/ServiceTools.astro`,
 * `sections/ServiceTechStack.astro`). Keyed by the label used in `content/services/*.md`
 * (`tools.items`, `techStack`).
 *
 * Files = the live site's icons (owner: the items look exactly as on varti-studio.com;
 * `wp-content/uploads/2024/01/t1–t4.svg`, `tech1–tech8.svg`): every file is a 64×64 box with the
 * glyph already placed in it (same shapes as Figma), drawn at 64 design px (mobile 40, live).
 * Inlined (`aria-hidden`, the label next to it is real text), colours as on live. Balsamiq is a
 * PNG wrapped in an SVG on live too (156 KB) → served as a file via `<img>`, not inlined.
 *
 * No icon (the tools without one yet) → `ToolItem` draws a placeholder (TODO in CLAUDE.md).
 */
import webflow from '../assets/images/tools/webflow.svg?raw';
import wix from '../assets/images/tools/wix.svg?raw';
import squarespace from '../assets/images/tools/squarespace.svg?raw';
import googleSites from '../assets/images/tools/google-sites.svg?raw';
import figma from '../assets/images/tools/figma.svg?raw';
import photoshop from '../assets/images/tools/photoshop.svg?raw';
import sketch from '../assets/images/tools/sketch.svg?raw';
import balsamiq from '../assets/images/tools/balsamiq.svg';
import miro from '../assets/images/tools/miro.svg?raw';
import invision from '../assets/images/tools/invision.svg?raw';
import afterEffects from '../assets/images/tools/after-effects.svg?raw';
import accessibility from '../assets/images/tools/accessibility.svg?raw';
import illustrator from '../assets/images/tools/illustrator.svg?raw';
import handSketching from '../assets/images/tools/hand-sketching.svg?raw';
import keynote from '../assets/images/tools/keynote.svg?raw';
import googleSlides from '../assets/images/tools/google-slides.svg?raw';
import powerpoint from '../assets/images/tools/powerpoint.svg?raw';
import notion from '../assets/images/tools/notion.svg?raw';
import dropboxPaper from '../assets/images/tools/dropbox-paper.svg?raw';
import creativeCloud from '../assets/images/tools/creative-cloud.svg?raw';

export type ToolIcon =
  /** Inline SVG markup (ids prefixed, decorative attributes added). */
  | { svg: string; src?: never }
  /** Heavy file (embedded raster): `<img src>`. */
  | { src: string; svg?: never };

/** Drop unreferenced ids, prefix referenced ones (several icons share one page), mark decorative. */
function prepare(raw: string, prefix: string): string {
  const referenced = new Set([...raw.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]));
  return raw
    .replace(/\s+id="([^"]*)"/g, (_, id: string) => (referenced.has(id) ? ` id="${prefix}-${id}"` : ''))
    .replace(/url\(#([^)]+)\)/g, (_, id: string) => `url(#${prefix}-${id})`)
    .replace('<svg ', '<svg aria-hidden="true" focusable="false" ')
    .trim();
}

const inline = (raw: string, slug: string): ToolIcon => ({ svg: prepare(raw, `tool-${slug}`) });

const ICONS: Record<string, ToolIcon> = {
  // Tools ("We also work with tools such as …")
  Webflow: inline(webflow, 'webflow'),
  Wix: inline(wix, 'wix'),
  Squarespace: inline(squarespace, 'squarespace'),
  'Google sites': inline(googleSites, 'google-sites'),
  // Technology stack
  Figma: inline(figma, 'figma'),
  Photoshop: inline(photoshop, 'photoshop'),
  Sketch: inline(sketch, 'sketch'),
  Balsamiq: { src: balsamiq.src },
  Miro: inline(miro, 'miro'),
  InVision: inline(invision, 'invision'),
  'After Effects': inline(afterEffects, 'after-effects'),
  'Accessibility tools': inline(accessibility, 'accessibility'),
  // Owner's files (64×64 box, as the live ones)
  Illustrator: inline(illustrator, 'illustrator'),
  'Hand sketching': inline(handSketching, 'hand-sketching'),
  Keynote: inline(keynote, 'keynote'),
  'Google Slides': inline(googleSlides, 'google-slides'),
  PowerPoint: inline(powerpoint, 'powerpoint'),
  Notion: inline(notion, 'notion'),
  'Dropbox Paper': inline(dropboxPaper, 'dropbox-paper'),
  'Creative Cloud': inline(creativeCloud, 'creative-cloud'),
};

const warned = new Set<string>();

/** Icon for a tool label, or `undefined` (placeholder) — warns once per label at build time. */
export function toolIcon(name: string): ToolIcon | undefined {
  const found = ICONS[name];
  if (!found && !warned.has(name)) {
    warned.add(name);
    console.warn(`[tools] no icon for "${name}" — placeholder shown (src/data/tools.ts).`);
  }
  return found;
}
