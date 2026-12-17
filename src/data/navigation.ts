/**
 * Site navigation — the single source for the header and the footer menus.
 * Labels / order as on the live site; `sub` = the header sub-label (header only).
 */
import { SERVICE_NAV, serviceLabel, servicePath, type ServiceSlug } from './services';

export interface NavLink {
  label: string;
  href: string;
}

/** Service menu link; `slug` = the service page (service cards key their icons by it). */
export interface NavServiceLink extends NavLink {
  slug: ServiceSlug;
}

/** "Our services" cards: the 9 services in the Figma "Our services" order. The header / footer
 *  dropdown is a separate list (below). */
const page = (slug: ServiceSlug): NavServiceLink => ({
  label: serviceLabel(slug),
  href: servicePath(slug),
  slug,
});

export const SERVICE_PAGE_LINKS: ReadonlyArray<NavServiceLink> = SERVICE_NAV.map((s) => page(s.slug));

/** /services catalog order (Figma 483:21152): the same order as the dropdown below. */
const CATALOG_ORDER: ReadonlyArray<ServiceSlug> = [
  'website-design-services',
  'mobile-application-design',
  'web-application-design',
  'branding-and-identity',
  'graphics-and-motion',
  'user-experience-expertise',
  'white-label',
  'webflow-development',
  'ai-design',
];

export const SERVICE_CATALOG_LINKS: ReadonlyArray<NavServiceLink> = CATALOG_ORDER.map(page);

/** "Services" dropdown (header + footer) — the owner's list, 2026-12-04 (replaces the 10-item
 *  list; Branding and Identity added 2026-12-07). */
export const NAV_SERVICES: ReadonlyArray<NavServiceLink> = [
  { ...page('website-design-services'), label: 'Website Design' },
  { ...page('mobile-application-design'), label: 'Mobile App Design' },
  { ...page('web-application-design'), label: 'Web App Design' },
  { ...page('branding-and-identity'), label: 'Branding and Identity' },
  { ...page('graphics-and-motion'), label: 'Graphics and Motion' },
  { ...page('user-experience-expertise'), label: 'UX Expertise' },
  { ...page('white-label'), label: 'White Label' },
  { ...page('webflow-development'), label: 'Webflow' },
  page('ai-design'),
];

/** Any service page is open (marks the "Services" item, also for pages not in the menu). */
export const isServicePath = (path: string) =>
  SERVICE_PAGE_LINKS.some((s) => isCurrentPath(path, s.href));

/** Top-level "Services" item: a link to the catalog page, with the dropdown next to it. */
export const NAV_SERVICES_ITEM = { label: 'Services', sub: 'What we do', href: '/services' } as const;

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
