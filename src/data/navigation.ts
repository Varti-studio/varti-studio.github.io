/**
 * Site navigation — the single source for the header and the footer menus.
 * Labels / order as on the live site; `sub` = the header sub-label (header only).
 */
import type { ServiceSlug } from './services';

export interface NavLink {
  label: string;
  href: string;
}

/** "Services" dropdown (header + footer): labels and order as on the live site. */
const SERVICES: ReadonlyArray<{ label: string; slug: ServiceSlug }> = [
  { label: 'Website design', slug: 'website-design-services' },
  { label: 'Mobile App Design', slug: 'mobile-application-design' },
  { label: 'Web App Design', slug: 'web-application-design' },
  { label: 'Branding and Identity', slug: 'branding-and-identity' },
  { label: 'Graphics and illustration', slug: 'graphics-and-illustration' },
  { label: 'UX Expertise', slug: 'user-experience-expertise' },
  { label: '2D & 3D Animation', slug: '2d-3d-animation' },
  { label: 'White Label', slug: 'white-label' },
];

export const NAV_SERVICES: ReadonlyArray<NavLink> = SERVICES.map((s) => ({
  label: s.label,
  href: `/${s.slug}`,
}));

/** Top-level "Services" item (a toggle — there is no services index page). */
export const NAV_SERVICES_ITEM = { label: 'Services', sub: 'What we do' } as const;

/** Top-level links after "Services". */
export const NAV_LINKS: ReadonlyArray<NavLink & { sub: string }> = [
  { label: 'Projects', sub: 'Our works', href: '/projects' },
  { label: 'Blog', sub: 'Our articles', href: '/blog' },
  { label: 'About', sub: 'Why us', href: '/about-us' },
  { label: 'Contacts', sub: 'Hire us', href: '/contacts' },
];

/** Footer legal links (live footer menu). */
export const LEGAL_LINKS: ReadonlyArray<NavLink> = [
  { label: 'Cookies Policy', href: '/cookies-policy' },
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms and Conditions', href: '/terms-and-conditions' },
];

/** Normalise `/projects/`, `/projects.html` → `/projects`. */
export const normalizePath = (pathname: string) =>
  pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';

/** Current page = the link itself or one of its sub-pages. */
export const isCurrentPath = (path: string, href: string) =>
  path === href || path.startsWith(`${href}/`);
