/**
 * The studio's Organization JSON-LD node — one source for the home page (`OrganizationSchema`)
 * and the Contacts page graph (same `@id`, so crawlers merge them into one entity).
 */
import { SITE } from '../config/site';
import { SOCIALS } from './socials';

export const organizationNode = () => ({
  '@type': 'Organization',
  '@id': SITE.schemaIds.organization,
  name: SITE.name,
  url: SITE.url,
  logo: {
    '@type': 'ImageObject',
    url: `${SITE.url}${SITE.logo.path}`,
    width: SITE.logo.width,
    height: SITE.logo.height,
  },
  email: SITE.email,
  address: { '@type': 'PostalAddress', addressCountry: SITE.addressCountry },
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: SITE.contactPoint.contactType,
    email: SITE.email,
    availableLanguage: [...SITE.contactPoint.availableLanguage],
  },
  sameAs: SOCIALS.filter((s) => !s.placeholder).map((s) => s.url),
});
