/**
 * Tool / technology icons for the service pages (block S3: `sections/ServiceTools.astro`,
 * `sections/ServiceTechStack.astro`). Keyed by the label used in `content/services/*.md`
 * (`tools.items`, `techStack`).
 *
 * Files = Figma SVG exports (Pro file qwFb1FZdeyem4FdRrPxkGT, `Services_desktop_1` 407:1370), inlined
 * (`aria-hidden`, the label next to it is real text). Colours as exported. `desktop` / `mobile` = the
 * glyph size in the icon box (64 design px desktop / 40 px mobile), from the Figma layers; the
 * mobile glyphs are the same shapes scaled (Accessibility = the mobile export, a merged group).
 * Google sites: the viewBox is the 35×48 glyph; the folded corner's stroke bleeds out
 * (`overflow="visible"`), as in Figma.
 *
 * No icon (Balsamiq — raster in Figma — and the tools without a Figma icon) → `ToolItem` draws a
 * placeholder until the owner delivers the files (TODO in CLAUDE.md).
 */
import webflow from '../assets/images/tools/webflow.svg?raw';
import wix from '../assets/images/tools/wix.svg?raw';
import squarespace from '../assets/images/tools/squarespace.svg?raw';
import googleSites from '../assets/images/tools/google-sites.svg?raw';
import figma from '../assets/images/tools/figma.svg?raw';
import photoshop from '../assets/images/tools/photoshop.svg?raw';
import sketch from '../assets/images/tools/sketch.svg?raw';
import miro from '../assets/images/tools/miro.svg?raw';
import invision from '../assets/images/tools/invision.svg?raw';
import afterEffects from '../assets/images/tools/after-effects.svg?raw';
import accessibility from '../assets/images/tools/accessibility.svg?raw';

type Size = readonly [width: number, height: number];

export interface ToolIcon {
  /** Inline SVG markup (ids prefixed, decorative attributes added). */
  svg: string;
  /** Glyph size in design px of the 1440 frame (icon box 64). */
  desktop: Size;
  /** Glyph size in px of the 375 frame (icon box 40). */
  mobile: Size;
  /** Mobile icon box when Figma has none (Squarespace: the 32 glyph alone, so its label sits 4px higher). */
  mobileBox?: number;
}

/**
 * Figma exports reuse ids (`clip0_0_4` in Wix, Figma, After Effects — on one page together):
 * drop unreferenced ids, prefix referenced ones, mark the SVG decorative.
 */
function prepare(raw: string, prefix: string): string {
  const referenced = new Set([...raw.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]));
  return raw
    .replace(/\s+id="([^"]*)"/g, (_, id: string) => (referenced.has(id) ? ` id="${prefix}-${id}"` : ''))
    .replace(/url\(#([^)]+)\)/g, (_, id: string) => `url(#${prefix}-${id})`)
    .replace('<svg ', '<svg aria-hidden="true" focusable="false" ')
    .trim();
}

const icon = (raw: string, slug: string, desktop: Size, mobile: Size, mobileBox?: number): ToolIcon => ({
  svg: prepare(raw, `tool-${slug}`),
  desktop,
  mobile,
  mobileBox,
});

const ICONS: Record<string, ToolIcon> = {
  // Tools ("We also work with tools such as …")
  Webflow: icon(webflow, 'webflow', [48, 48], [32, 32]),
  Wix: icon(wix, 'wix', [48, 48], [40, 40]),
  Squarespace: icon(squarespace, 'squarespace', [48, 48], [32, 32], 32),
  'Google sites': icon(googleSites, 'google-sites', [35, 48], [24, 32]),
  // Technology stack
  Figma: icon(figma, 'figma', [48, 48], [32, 32]),
  Photoshop: icon(photoshop, 'photoshop', [64, 64], [40, 40]),
  Sketch: icon(sketch, 'sketch', [48, 48], [32, 32]),
  Miro: icon(miro, 'miro', [64, 64], [40, 40]),
  InVision: icon(invision, 'invision', [48, 48], [32, 32]),
  'After Effects': icon(afterEffects, 'after-effects', [48, 48], [32, 32]),
  'Accessibility tools': icon(accessibility, 'accessibility', [48, 48], [32, 32]),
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
