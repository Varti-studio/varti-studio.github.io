/** Global site settings. Values mirror the live WordPress site (AIOSEO). */
export const SITE = {
  url: 'https://varti-studio.com',
  name: 'Varti Studio',
  /** og:site_name on the live site */
  ogSiteName: 'Varti Studio - Creative UI/UX Design Agency',
  lang: 'en',
  ogLocale: 'en_US',
  /** Fallback description, used only when a page has none (a build warning is printed). */
  defaultDescription:
    'Get in touch with an outstanding design agency from Ukraine in Canada ✅ Take advantage of the best contemporary UI/UX practices and partner with true masters of their craft',
  gtmId: 'GTM-P77B255',
  /** Contacts (footer "Get in touch", Organization JSON-LD) — live site. */
  email: 'info@varti-studio.com',
  location: 'Ukraine',
  addressCountry: 'UA',
  /** Organization `contactPoint` (owner). */
  contactPoint: {
    contactType: 'sales',
    availableLanguage: ['English', 'Ukrainian'],
  },
  /** JSON-LD node ids, shared across pages so the entities link up. */
  schemaIds: {
    organization: 'https://varti-studio.com/#organization',
    website: 'https://varti-studio.com/#website',
  },
} as const;
