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
] as const;

export const SERVICES = [
  'Website & Landings',
  'Mobile App',
  'Web App',
  'Pitch Deck',
  'UX Expertise',
  'Graphics & Illustration',
  '2D & 3D Motion',
  'Design System',
  'Branding & Identity',
  'Webflow',
  'Product Design',
  'Social Media',
  'AI Visual Content',
] as const;

export type Industry = (typeof INDUSTRIES)[number];
export type Service = (typeof SERVICES)[number];
