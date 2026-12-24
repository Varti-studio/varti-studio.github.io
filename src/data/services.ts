/**
 * Service pages: ONE template (`pages/[service].astro`) + the `services` content collection
 * (`content/services/<slug>.md`, block S0). This file holds only what must be known synchronously:
 * the 9 page slugs (= live URLs, collection enum) and their short names (header / footer menu,
 * breadcrumbs, Service JSON-LD).
 */

/** Order = the live "Services" menu; labels in Title Case (owner's screenshot, 2026-11-19). */
export const SERVICE_NAV = [
  { slug: 'website-design-services', label: 'Website Design' },
  { slug: 'mobile-application-design', label: 'Mobile App Design' },
  { slug: 'web-application-design', label: 'Web App Design' },
  { slug: 'branding-and-identity', label: 'Branding and Identity' },
  { slug: 'webflow-development', label: 'Webflow Development' },
  { slug: 'user-experience-expertise', label: 'UX Expertise' },
  { slug: 'graphics-and-motion', label: 'Graphics and Motion' },
  { slug: 'white-label', label: 'White Label' },
  { slug: 'ai-design', label: 'AI-Powered Design' },
] as const;

export type ServiceSlug = (typeof SERVICE_NAV)[number]['slug'];

/** Collection enum (`slug` in `content/services/*.md`). */
export const SERVICE_SLUGS = SERVICE_NAV.map((s) => s.slug) as [ServiceSlug, ...ServiceSlug[]];

export const serviceLabel = (slug: ServiceSlug): string =>
  SERVICE_NAV.find((s) => s.slug === slug)!.label;

export const servicePath = (slug: ServiceSlug) => `/${slug}`;

// The header / footer "Services" dropdown lives in `data/navigation.ts`.

/**
 * Home "Let's create something amazing" block (Figma services 336:167 / mobile 339:1964; list and
 * rows = owner's screenshot, 2026-11-30, confirmed again 2026-12-04). Labels as on the screenshot
 * (uppercase via CSS). Order = desktop rows (also the mobile column); `rowEnd` ends a row.
 */
export const HOME_SERVICES: ReadonlyArray<{ label: string; href: string; rowEnd?: boolean }> = [
  { label: 'Website', href: servicePath('website-design-services') },
  { label: 'Mobile App', href: servicePath('mobile-application-design') },
  { label: 'Web App', href: servicePath('web-application-design'), rowEnd: true },
  { label: 'Graphics & Motion', href: servicePath('graphics-and-motion') },
  { label: 'White Label', href: servicePath('white-label') },
  { label: 'UX Expertise', href: servicePath('user-experience-expertise'), rowEnd: true },
  { label: 'Branding', href: servicePath('branding-and-identity') },
  { label: 'Webflow', href: servicePath('webflow-development') },
  { label: 'AI-Powered Design', href: servicePath('ai-design'), rowEnd: true },
];
