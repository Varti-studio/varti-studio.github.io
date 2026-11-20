/**
 * Site navigation — the single source for the header and the footer menus.
 * Labels / order as on the live site; `sub` = the header sub-label (header only).
 */
import { SERVICE_NAV, servicePath, type ServiceSlug } from './services';

export interface NavLink {
  label: string;
  href: string;
}

/** Service menu link; `hasPage: false` = no page yet (links to /contacts, never marked current).
 *  `slug` = the service page (only with `hasPage`; service cards key their icons by it). */
export interface NavServiceLink extends NavLink {
  hasPage: boolean;
  slug?: ServiceSlug;
}

/** "Services" dropdown (header + footer): the 8 service pages (`SERVICE_NAV` in data/services.ts,
 *  live order, Title Case labels) + Webflow / AI items (owner's screenshot, 2026-11-19). */

// TODO: Webflow / AI Visual Content / AI Engineering have no pages yet → /contacts (as Home
// services); give them their slugs once the pages exist.
const SERVICES_WITHOUT_PAGE: ReadonlyArray<string> = ['Webflow', 'AI Visual Content', 'AI Engineering'];

export const NAV_SERVICES: ReadonlyArray<NavServiceLink> = [
  ...SERVICE_NAV.map((s) => ({ label: s.label, href: servicePath(s.slug), hasPage: true, slug: s.slug })),
  ...SERVICES_WITHOUT_PAGE.map((label) => ({ label, href: '/contacts', hasPage: false })),
];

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

/** Normalise `/projects/`, `/projects.html` → `/projects`; `/index.html` (build) → `/`. */
export const normalizePath = (pathname: string) =>
  pathname.replace(/\.html$/, '').replace(/\/index$/, '').replace(/\/+$/, '') || '/';

/** Current page = the link itself or one of its sub-pages. */
export const isCurrentPath = (path: string, href: string) =>
  path === href || path.startsWith(`${href}/`);

/**
 * `aria-current` value for a nav link: 'page' on the page itself, 'true' on its sub-pages
 * (e.g. Projects on /projects/healhub — the current section, not the current page).
 */
export const ariaCurrent = (path: string, href: string): 'page' | 'true' | undefined =>
  path === href ? 'page' : isCurrentPath(path, href) ? 'true' : undefined;
