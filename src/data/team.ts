/**
 * About page team data (Figma qwFb1FZdeyem4FdRrPxkGT, `About_us_desktop_new` 372:1828).
 *
 * TEAM — "Meet our team" cards (372:1941 …), Figma order (= live) without Lera Horbachova (left
 * the team, owner 2026-11-30). Photos = 3× renders of the
 * Figma card (783×840: fill + frame + photo, built from the Figma fills, owner), one per person.
 * TEAM_PHOTOS — group photos under the cards (372:2001 / 2019 / 2021 / 2011; mobile 372:3409 …),
 * in DOM order = desktop rows (wide + narrow, narrow + wide) = mobile flow (wide, 2 narrow, wide).
 */
import type { ImageMetadata } from 'astro';

import valentyn from '../assets/images/team/valentyn-khenkin.png';
import tetiana from '../assets/images/team/tetiana-fedor.png';
import hanna from '../assets/images/team/hanna-babych.png';
import olga from '../assets/images/team/olga-varava.png';
import diana from '../assets/images/team/diana-kalashnyk.png';
import alina from '../assets/images/team/alina-naboka.png';
import valeriia from '../assets/images/team/valeriia-popova.png';

import gallery1 from '../assets/images/gallery/team-1.jpg';
import gallery2 from '../assets/images/gallery/team-2.jpg';
import gallery3 from '../assets/images/gallery/team-3.jpg';
import gallery4 from '../assets/images/gallery/team-4.jpg';

export interface TeamMember {
  name: string;
  /** Job title, as in Figma. */
  role: string;
  photo: ImageMetadata;
}

export const TEAM: TeamMember[] = [
  { name: 'Valentyn Khenkin', role: 'CEO and Art Director', photo: valentyn },
  { name: 'Tetiana Fedor', role: 'Lead of Design Department', photo: tetiana },
  { name: 'Hanna Babych', role: 'UX/UI, Lead Product Designer', photo: hanna },
  { name: 'Olga Varava', role: 'Sales and Project Manager', photo: olga },
  { name: 'Diana Kalashnyk', role: 'UX/UI Designer', photo: diana },
  { name: 'Alina Naboka', role: 'UX/UI Designer', photo: alina },
  { name: 'Valeriia Popova', role: 'Sales and Project Manager', photo: valeriia },
];

/**
 * Empty cards after the team (owner, 2026-11-30: two more people are joining). Lower the number
 * as real members are added to `TEAM`; 7 + 2 = 9 fills the 3-column grid.
 */
export const TEAM_PLACEHOLDERS = 2;

/** Image alt for a team card: "[Name], [Job Title] at Varti Studio" (owner). */
export const teamAlt = (m: TeamMember) => `${m.name}, ${m.role} at Varti Studio`;

/**
 * Figma image-fill geometry inside the photo box, in % of the box: rendered image width,
 * left and top offsets (height follows the file's aspect ratio).
 */
export interface PhotoCrop {
  w: number;
  left: number;
  top: number;
}

export interface TeamPhoto {
  image: ImageMetadata;
  alt: string;
  /** Wide box (desktop 700×340 / mobile 343×156); narrow = 416×340 / 165×156. */
  wide: boolean;
  /** VARTI STUDIO logo overlaid on the photo (separate SVG). */
  logo?: boolean;
  crop: { desktop: PhotoCrop; mobile: PhotoCrop };
}

export const TEAM_PHOTOS: TeamPhoto[] = [
  {
    image: gallery1,
    alt: 'Varti Studio team sitting on the floor with laptops and books',
    wide: true,
    logo: true,
    // Mobile = Figma object-cover of the 343×156 box (centred).
    crop: { desktop: { w: 107.52, left: -3.76, top: -47.29 }, mobile: { w: 100, left: 0, top: -44.47 } },
  },
  {
    image: gallery2,
    alt: 'Varti Studio team posing with white armchairs, a disco ball and a paper cone in a white studio',
    wide: false,
    crop: { desktop: { w: 146.36, left: -18.16, top: -3.8 }, mobile: { w: 144.55, left: -16.64, top: 0 } },
  },
  {
    image: gallery3,
    alt: 'Varti Studio team in white T-shirts with laptops and books by a concrete wall',
    wide: false,
    crop: { desktop: { w: 146.92, left: -8.93, top: -14.57 }, mobile: { w: 155.26, left: -10.3, top: -4.75 } },
  },
  {
    image: gallery4,
    alt: 'Varti Studio team in black T-shirts sitting on a white sofa and chairs',
    wide: true,
    crop: { desktop: { w: 121.79, left: -6.61, top: -48.24 }, mobile: { w: 125.15, left: -8.02, top: -65.41 } },
  },
];
