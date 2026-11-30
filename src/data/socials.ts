/**
 * Studio profiles — the single source for the footer icons and the Organization JSON-LD `sameAs`.
 * URLs and order from the live site's "Get in touch" block (= Figma footer order).
 */
export type SocialId =
  | 'behance'
  | 'dribbble'
  | 'linkedin'
  | 'x'
  | 'trustpilot'
  | 'clutch'
  | 'ui8'
  | 'webflow'
  | 'github';

export interface Social {
  id: SocialId;
  /** Platform name, used in the link label ("Varti Studio on …"). */
  name: string;
  url: string;
  /** Temporary URL (not the studio's profile yet): shown, but left out of JSON-LD `sameAs`. */
  placeholder?: boolean;
}

export const SOCIALS: ReadonlyArray<Social> = [
  { id: 'behance', name: 'Behance', url: 'https://www.behance.net/varti-studio' },
  { id: 'dribbble', name: 'Dribbble', url: 'https://dribbble.com/VartiStudio' },
  { id: 'linkedin', name: 'LinkedIn', url: 'https://www.linkedin.com/company/vartistudio/' },
  { id: 'x', name: 'X', url: 'https://x.com/VartiStudio' },
  { id: 'trustpilot', name: 'Trustpilot', url: 'https://www.trustpilot.com/review/varti-studio.com' },
  { id: 'clutch', name: 'Clutch', url: 'https://clutch.co/profile/varti-studio' },
  { id: 'ui8', name: 'UI8', url: 'https://ui8.net/users/varti-studio' },
  { id: 'webflow', name: 'Webflow', url: 'https://webflow.com/@varti-studio' },
  // Owner: footer only, last. TODO: the studio's GitHub profile URL (owner to send), then drop
  // `placeholder` so it joins `sameAs`.
  { id: 'github', name: 'GitHub', url: 'https://github.com/', placeholder: true },
];

/** Contacts page "Social" block (Figma 439:1580 / 439:1627): Figma order, no Webflow. */
const CONTACTS_SOCIAL_IDS: ReadonlyArray<SocialId> = [
  'behance',
  'dribbble',
  'linkedin',
  'x',
  'trustpilot',
  'clutch',
  'ui8',
];

export const CONTACTS_SOCIALS: ReadonlyArray<Social> = CONTACTS_SOCIAL_IDS.map((id) => {
  const social = SOCIALS.find((s) => s.id === id);
  if (!social) throw new Error(`socials: unknown id "${id}"`);
  return social;
});

export const socialUrl = (id: SocialId): string => {
  const social = SOCIALS.find((s) => s.id === id);
  if (!social) throw new Error(`socials: unknown id "${id}"`);
  return social.url;
};
