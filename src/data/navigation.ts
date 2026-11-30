/**
 * Site navigation — the single source for the header and the footer menus.
 * Labels / order as on the live site; `sub` = the header sub-label (header only).
 */
import { SERVICE_NAV, serviceLabel, servicePath, type ServiceSlug } from './services';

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

/** "Services" dropdown (header + footer), order and set = the Home services block (owner's
 *  screenshot, 2026-11-30): full Title Case names for the pages that exist (`SERVICE_NAV`), the
 *  new services without a page link to /contacts. Graphics and Illustration and 2D & 3D Animation
 *  are no longer in the menu (their pages stay; "Our services" cards still list all 8). */

// TODO: Graphics & Motion / AI Design / Webflow have no pages yet → /contacts (as Home services);
// give them their slugs once the pages exist.
export const SERVICES_WITHOUT_PAGE = ['Graphics & Motion', 'AI Design', 'Webflow'] as const;
type ServiceWithoutPage = (typeof SERVICES_WITHOUT_PAGE)[number];

const page = (slug: ServiceSlug): NavServiceLink => ({
  label: serviceLabel(slug),
  href: servicePath(slug),
  hasPage: true,
  slug,
});
const noPage = (label: ServiceWithoutPage): NavServiceLink => ({ label, href: '/contacts', hasPage: false });

export const NAV_SERVICES: ReadonlyArray<NavServiceLink> = [
  page('website-design-services'),
  page('mobile-application-design'),
  page('web-application-design'),
  noPage('Graphics & Motion'),
  page('white-label'),
  noPage('AI Design'),
  page('branding-and-identity'),
  noPage('Webflow'),
  page('user-experience-expertise'),
];

/** All 8 service pages (`SERVICE_NAV` order) — "Our services" cards on the service pages. */
export const SERVICE_PAGE_LINKS: ReadonlyArray<NavServiceLink> = SERVICE_NAV.map((s) => page(s.slug));

/** Any service page is open (marks the "Services" toggle, also for pages not in the menu). */
export const isServicePath = (path: string) =>
  SERVICE_PAGE_LINKS.some((s) => isCurrentPath(path, s.href));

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
