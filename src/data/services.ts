/**
 * Service pages: ONE template (`pages/[service].astro`) + the `services` content collection
 * (`content/services/<slug>.md`, block S0). This file holds only what must be known synchronously:
 * the 8 slugs (= live URLs, collection enum) and their short names (header / footer menu,
 * breadcrumbs, Service JSON-LD).
 */

/** Order = the live "Services" menu; labels in Title Case (owner's screenshot, 2026-11-19). */
export const SERVICE_NAV = [
  { slug: 'website-design-services', label: 'Website Design' },
  { slug: 'mobile-application-design', label: 'Mobile App Design' },
  { slug: 'web-application-design', label: 'Web App Design' },
  { slug: 'branding-and-identity', label: 'Branding and Identity' },
  { slug: 'graphics-and-illustration', label: 'Graphics and Illustration' },
  { slug: 'user-experience-expertise', label: 'UX Expertise' },
  { slug: '2d-3d-animation', label: '2D & 3D Animation' },
  { slug: 'white-label', label: 'White Label' },
] as const;

export type ServiceSlug = (typeof SERVICE_NAV)[number]['slug'];

/** Collection enum (`slug` in `content/services/*.md`). */
export const SERVICE_SLUGS = SERVICE_NAV.map((s) => s.slug) as [ServiceSlug, ...ServiceSlug[]];

export const serviceLabel = (slug: ServiceSlug): string =>
  SERVICE_NAV.find((s) => s.slug === slug)!.label;

export const servicePath = (slug: ServiceSlug) => `/${slug}`;

// The header / footer "Services" dropdown lives in `data/navigation.ts`.

/**
 * Home "Let's create something amazing" block (Figma services 336:167 / mobile 339:1964).
 * Labels as in Figma (uppercase via CSS). Order = desktop rows; `rowEnd` ends a desktop row.
 * `mobileOrder` = position in the mobile column (Figma mobile frame follows the nav order).
 */
export const HOME_SERVICES: ReadonlyArray<{
  label: string;
  href: string;
  rowEnd?: boolean;
  mobileOrder: number;
}> = [
  { label: 'Website', href: servicePath('website-design-services'), mobileOrder: 1 },
  { label: 'Mobile App', href: servicePath('mobile-application-design'), mobileOrder: 2 },
  { label: 'Web app', href: servicePath('web-application-design'), rowEnd: true, mobileOrder: 3 },
  { label: 'Animation', href: servicePath('2d-3d-animation'), mobileOrder: 7 },
  { label: 'White label', href: servicePath('white-label'), rowEnd: true, mobileOrder: 8 },
  { label: 'Branding', href: servicePath('branding-and-identity'), mobileOrder: 4 },
  { label: 'Illustration', href: servicePath('graphics-and-illustration'), mobileOrder: 5 },
  { label: 'UX Expertise', href: servicePath('user-experience-expertise'), rowEnd: true, mobileOrder: 6 },
  // TODO: Webflow / AI Visual Content / AI Engineering have no pages yet — link to /contacts until they exist.
  { label: 'Webflow', href: '/contacts', mobileOrder: 9 },
  { label: 'AI Visual Content', href: '/contacts', rowEnd: true, mobileOrder: 10 },
  { label: 'AI engineering', href: '/contacts', rowEnd: true, mobileOrder: 11 },
];
