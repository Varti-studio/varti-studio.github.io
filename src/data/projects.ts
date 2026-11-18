/**
 * Home "Our projects" carousel (layout: Figma qwFb1FZdeyem4FdRrPxkGT, desktop 336:143 /
 * mobile 339:1988).
 *
 * Projects, order and covers come from the live home carousel (owner's decision), not from the
 * Figma covers. Live order with `initialSlide: 3` → Bookish is selected by default.
 * Live home links point to unpublished WP posts (404), so internal links use the public case
 * slugs; "Happy New Year" and "Interior design studio" have no public case → Behance
 * (TODO: exact gallery URLs).
 * Covers: live originals, 1616×1616 (≥ 2× the 480px selected size).
 * `type` completes the alt: "<name> - <type>".
 */
import type { ImageMetadata } from 'astro';
import healhub from '../assets/images/projects/healhub.jpg';
import happyNewYear from '../assets/images/projects/happy-new-year.jpg';
import neobank from '../assets/images/projects/neobank.jpg';
import bookish from '../assets/images/projects/bookish.jpg';
import watchStore from '../assets/images/projects/watch-store.jpg';
import interiorDesignStudio from '../assets/images/projects/interior-design-studio.jpg';

const BEHANCE = 'https://www.behance.net/varti-studio';

export type HomeProject = {
  name: string;
  type: string;
  cover: ImageMetadata;
} & (
  | { /** case study in `content/projects` → `/projects/<slug>` */ slug: string; href?: never }
  | { /** external link (opens in a new tab) */ href: string; slug?: never }
);

export const HOME_PROJECTS: HomeProject[] = [
  { name: 'Healhub', type: 'medicine search mobile app design', slug: 'healhub', cover: healhub },
  { name: 'Happy New Year', type: 'holiday 3D illustration', href: BEHANCE, cover: happyNewYear },
  { name: 'NeoBank', type: 'banking web app design', slug: 'neobank-2', cover: neobank },
  { name: 'Bookish', type: 'reader mobile app design', slug: 'bookish', cover: bookish },
  {
    name: 'Watch Store',
    type: 'e-commerce website design',
    slug: 'watch-store-2',
    cover: watchStore,
  },
  {
    name: 'Interior design studio',
    type: 'website design',
    href: BEHANCE,
    cover: interiorDesignStudio,
  },
];

/** Index of the project selected on load (live `initialSlide: 3`). */
export const HOME_PROJECTS_INITIAL = 3;
