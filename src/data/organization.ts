/**
 * The studio's Organization JSON-LD node — one source for the home page (`OrganizationSchema`)
 * and the Contacts page graph (same `@id`, so crawlers merge them into one entity).
 * TODO: add `logo` once a raster logo >= 112×112 exists.
 */
import { SITE } from '../config/site';
import { SOCIALS } from './socials';

export const organizationNode = () => ({
  '@type': 'Organization',
  '@id': SITE.schemaIds.organization,
  name: SITE.name,
  url: SITE.url,
  email: SITE.email,
  address: { '@type': 'PostalAddress', addressCountry: SITE.addressCountry },
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: SITE.contactPoint.contactType,
    email: SITE.email,
    availableLanguage: [...SITE.contactPoint.availableLanguage],
  },
  sameAs: SOCIALS.map((s) => s.url),
});
