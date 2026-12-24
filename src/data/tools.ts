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
import blender from '../assets/images/tools/blender.svg?raw';
import protopie from '../assets/images/tools/protopie.svg?raw';
import lottie from '../assets/images/tools/lottie.svg?raw';
import principle from '../assets/images/tools/principle.svg?raw';
import openai from '../assets/images/tools/openai.svg?raw';
import midjourney from '../assets/images/tools/midjourney.svg?raw';
import nanoBanana from '../assets/images/tools/nano-banana.svg?raw';
import shopify from '../assets/images/tools/shopify.svg?raw';
import instant from '../assets/images/tools/instant.svg?raw';
import claude from '../assets/images/tools/claude.svg?raw';
import seedance from '../assets/images/tools/seedance.svg?raw';
import kling from '../assets/images/tools/kling.svg?raw';

export type ToolIcon =
  /** Inline SVG markup (ids prefixed, decorative attributes added). */
  | { svg: string; src?: never }
  /** Heavy file (embedded raster): `<img src>`. */
  | { src: string; svg?: never };

/** Drop unreferenced ids, prefix referenced ones (several icons share one page), mark decorative. */
function prepare(raw: string, prefix: string): string {
  const referenced = new Set(
    [...raw.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)].map((m) => m[1] ?? m[2]),
  );
  return raw
    .replace(/\s+id="([^"]*)"/g, (_, id: string) => (referenced.has(id) ? ` id="${prefix}-${id}"` : ''))
    .replace(/url\(#([^)]+)\)/g, (_, id: string) => `url(#${prefix}-${id})`)
    .replace(/href="#([^"]+)"/g, (_, id: string) => `href="#${prefix}-${id}"`)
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
  // Figma Services_desktop_5 (462:21775 / 22044 / 22062 / 22071), glyph placed in the 64×64 box
  Blender: inline(blender, 'blender'),
  Protopie: inline(protopie, 'protopie'),
  Lottie: inline(lottie, 'lottie'),
  Principle: inline(principle, 'principle'),
  // Figma Services_desktop_8 (487:21931, AI Design)
  OpenAI: inline(openai, 'openai'),
  Midjourney: inline(midjourney, 'midjourney'),
  'Nano Banana': inline(nanoBanana, 'nano-banana'),
  Claude: inline(claude, 'claude'),
  Shopify: inline(shopify, 'shopify'),
  Instant: inline(instant, 'instant'),
  Seedance: inline(seedance, 'seedance'),
  Kling: inline(kling, 'kling'),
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
