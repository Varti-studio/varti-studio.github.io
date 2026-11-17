/**
 * Project filters on /projects. Keys = live WordPress term slugs
 * (Industries = WP tags, Services = WP categories); labels as shown on the live site.
 */
export const INDUSTRIES = {
  crypto: 'Crypto',
  entertainment: 'Entertainment',
  healthcare: 'Healthcare',
  'e-commerce': 'E-commerce',
  beauty: 'Beauty',
  delivery: 'Delivery',
  finance: 'Finance',
  wellness: 'Wellness',
  saas: 'SaaS',
  travel: 'Travel',
} as const;

export const SERVICES = {
  'website-landing': 'Website & Landing',
  'mobile-app': 'Mobile App',
  '2d-3d-motion': '2D & 3D Motion',
  'design-system': 'Design System',
  'pitch-deck': 'Pitch Deck',
  webflow: 'Webflow',
  'product-design': 'Product Design',
  'branding-identity': 'Branding & Identity',
  logo: 'Logo',
  'web-design': 'Web design',
  'web-app': 'Web App',
} as const;

export type IndustryKey = keyof typeof INDUSTRIES;
export type ServiceKey = keyof typeof SERVICES;

export const industryKeys = Object.keys(INDUSTRIES) as [IndustryKey, ...IndustryKey[]];
export const serviceKeys = Object.keys(SERVICES) as [ServiceKey, ...ServiceKey[]];
