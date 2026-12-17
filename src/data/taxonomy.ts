/**
 * Project filters on /projects (Figma `Projects_desktop_new_1` 396:14547, owner's lists).
 * The values are stored as-is in `content/projects/*.md` (`industries` / `services`); the
 * collection schema turns them into enums, so a typo fails the build.
 * Order = filter dropdown order.
 */
export const INDUSTRIES = [
  'E-commerce',
  'Crypto',
  'Finance',
  'Healthcare',
  'SaaS',
  'Travel',
  'Beauty',
  'Delivery',
  'Entertainment',
  'Corporate Website',
  'Education',
  'Real Estate',
  'Agent Studio',
] as const;

/** Project filter values (owner's list of 2026-11-30). Not tied to the header menu any more
 *  (the menu is the 10 service pages, 2026-12-04); the service pages pick their value via
 *  `projectsService`. Renaming a value means touching the project files. */
export const SERVICES = [
  'Website Design',
  'Mobile App Design',
  'Web App Design',
  'Graphics & Motion',
  'White Label',
  'AI-Powered Design',
  'Branding and Identity',
  'Webflow',
  'UX Expertise',
] as const;

export type Industry = (typeof INDUSTRIES)[number];
export type Service = (typeof SERVICES)[number];

/* ------------------------------------------------------------------------------------------------
 * Filter options (block P1): label + URL slug (`?industry=finance,crypto&service=web-app`).
 * Slugs are derived from the labels; a collision fails the build.
 * ---------------------------------------------------------------------------------------------- */

export type FilterOption = { label: string; slug: string };

/** 'Website & Landings' → 'website-landings', '2D & 3D Motion' → '2d-3d-motion'. */
export const filterSlug = (label: string): string =>
  label
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const toOptions = (labels: readonly string[], group: string): FilterOption[] => {
  const options = labels.map((label) => ({ label, slug: filterSlug(label) }));
  const seen = new Set<string>();
  for (const { label, slug } of options) {
    if (seen.has(slug)) throw new Error(`taxonomy: duplicate ${group} slug "${slug}" ("${label}")`);
    seen.add(slug);
  }
  return options;
};

export const INDUSTRY_OPTIONS = toOptions(INDUSTRIES, 'industry');
export const SERVICE_OPTIONS = toOptions(SERVICES, 'service');
