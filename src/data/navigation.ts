/**
 * Site navigation — the single source for the header and the footer menus.
 * Labels / order as on the live site; `sub` = the header sub-label (header only).
 */
import { AI_VISUAL_CONTENT, SERVICE_NAV, serviceLabel, servicePath, type ServiceSlug } from './services';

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

/** "Our services" cards: the 10 services in the Figma "Our services" order (Webflow page
 *  2026-12-04). AI Visual Content has no page yet → /contacts, never marked current
 *  (`hasPage: false`). The header / footer dropdown is a separate, shorter list (below). */
const page = (slug: ServiceSlug): NavServiceLink => ({
  label: serviceLabel(slug),
  href: servicePath(slug),
  hasPage: true,
  slug,
});

const bySlug = (slug: ServiceSlug) => page(slug);
const ai: NavServiceLink = { label: AI_VISUAL_CONTENT.label, href: AI_VISUAL_CONTENT.href, hasPage: false };

export const SERVICE_PAGE_LINKS: ReadonlyArray<NavServiceLink> = [
  ...SERVICE_NAV.map((s) => bySlug(s.slug)),
  ai,
];

/** "Services" dropdown (header + footer) — the owner's list, 2026-12-04 (replaces the 10-item
 *  list). Graphics and Motion / AI Design have no page yet → /contacts, never marked current. */
const noPage = (label: string): NavServiceLink => ({ label, href: AI_VISUAL_CONTENT.href, hasPage: false });

export const NAV_SERVICES: ReadonlyArray<NavServiceLink> = [
  { ...page('website-design-services'), label: 'Website Design' },
  { ...page('mobile-application-design'), label: 'Mobile App Design' },
  { ...page('web-application-design'), label: 'Web App Design' },
  noPage('Graphics and Motion'),
  { ...page('user-experience-expertise'), label: 'UX Expertise' },
  { ...page('white-label'), label: 'White Label' },
  { ...page('webflow-development'), label: 'Webflow' },
  noPage('AI Design'),
];

/** Any service page is open (marks the "Services" toggle, also for pages not in the menu). */
export const isServicePath = (path: string) =>
  SERVICE_PAGE_LINKS.some((s) => s.hasPage && isCurrentPath(path, s.href));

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
