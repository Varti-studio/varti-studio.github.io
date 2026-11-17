/**
 * Service pages (one shared template: ServiceLayout).
 * slug / seoTitle / description come from the live site (AIOSEO); h1 is the live H1 until Figma replaces it.
 */
export interface Service {
  slug: string;
  h1: string;
  seoTitle: string;
  description: string;
}

export const SERVICE_PAGES = {
  'website-design-services': {
    slug: 'website-design-services',
    h1: 'Website design services',
    seoTitle: 'Web Design Services - Design your own website as you want',
    description:
      'Looking for expert web designing services? ⏩ Varti Studio offers high quality custom and other types of web design services tailored to your needs.⏩ Get in touch now! ⚡',
  },
  'mobile-application-design': {
    slug: 'mobile-application-design',
    h1: 'Mobile Application Design',
    seoTitle: 'Mobile App Design Services in Canada - UI/UX App Design | Varti Studio',
    description:
      'Elevate your app with expert mobile app design by Varti Studio! ⏩ Explore our mobile app design services now.⏩ Start designing your dream app today! ⚡',
  },
  'web-application-design': {
    slug: 'web-application-design',
    h1: 'Web Application Design',
    seoTitle: 'Web Application Design Services - UI/UX for Web Apps',
    description:
      'Looking for professional web app design services?⏩ Varti Studio offers top-notch web application UI/UX design services for your business.⏩ Learn about it now! ⚡',
  },
  'branding-and-identity': {
    slug: 'branding-and-identity',
    h1: 'Branding and Identity',
    seoTitle: 'Branding and Identity Services - Custom brand design solutions',
    description:
      'Need expert branding and identity services?⏩ Varti Studio branding and identity agency is here to help you create your perfect brand.⏩ Contact us to start! ⚡',
  },
  'graphics-and-illustration': {
    slug: 'graphics-and-illustration',
    h1: 'Graphics and illustration',
    seoTitle: 'Illustration and Graphic Design Services - Web Design Agency',
    description:
      'Need custom illustrations, or graphic design, or both?⏩ Varti Studio’s illustration and graphic design services deliver unique, creative designs.⏩ Contact us now! ⚡',
  },
  'user-experience-expertise': {
    slug: 'user-experience-expertise',
    h1: 'User experience expertise',
    seoTitle: 'UX Expertise – Quality UX Audit to Improve Website Conversions',
    description:
      'Need professional UX design expertise?⏩ Varti Studio offers UX expertise services that will help you to improve your app or website.⏩ Contact us now! ⚡',
  },
  '2d-3d-animation': {
    slug: '2d-3d-animation',
    h1: '2d & 3d Animation',
    seoTitle: '2D and 3D Animation Services - Animation studio in Canada | Varti Studio',
    description:
      'Looking for exceptional 2D and 3D animation services? ⏩ Varti Studio offers top-tier animation solutions. ⏩ Contact us now and turn your ideas into reality! ⚡',
  },
  'white-label': {
    slug: 'white-label',
    h1: 'White label',
    seoTitle: 'White Label Web Design Services | Varti Studio',
    description:
      'Looking for a reliable white label agency?⏩ Varti Studio offers expert white label web design services to elevate your business.⏩ Get started today! ⚡',
  },
} as const satisfies Record<string, Service>;

export type ServiceSlug = keyof typeof SERVICE_PAGES;

/** Header "Services" dropdown: labels as on the live site, order as on the live site. */
export const NAV_SERVICES: ReadonlyArray<{ label: string; slug: ServiceSlug }> = [
  { label: 'Website design', slug: 'website-design-services' },
  { label: 'Mobile App Design', slug: 'mobile-application-design' },
  { label: 'Web App Design', slug: 'web-application-design' },
  { label: 'Branding and Identity', slug: 'branding-and-identity' },
  { label: 'Graphics and illustration', slug: 'graphics-and-illustration' },
  { label: 'UX Expertise', slug: 'user-experience-expertise' },
  { label: '2D & 3D Animation', slug: '2d-3d-animation' },
  { label: 'White Label', slug: 'white-label' },
];
