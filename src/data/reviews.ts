/**
 * "Our customers love what we do" reviews (layout: Figma qwFb1FZdeyem4FdRrPxkGT, desktop
 * 336:251 / mobile 339:2003).
 *
 * Owner (2026-11-30): the reviews published on Clutch in 2025-2026, newest first (replaced the
 * 8 reviews of the live slider). `text` = the reviewer's own quote from the Clutch review,
 * verbatim; `author` = the reviewer's position and company as Clutch shows it.
 * `link` = Clutch's share URL of that single review: it redirects to the right profile page
 * and anchor, so it keeps working when new reviews push it to another page.
 * Adding a review: copy the "Share" link of the review on the Clutch profile.
 */
import type { ImageMetadata } from 'astro';
import clutchLogo from '../assets/images/logo-clutch.svg';
import trustpilotLogo from '../assets/images/logo-trustpilot.svg';
import { socialUrl } from './socials';

export type ReviewPlatform = 'clutch' | 'trustpilot';

export const REVIEW_PLATFORMS: Record<
  ReviewPlatform,
  { name: string; profile: string; logo: ImageMetadata }
> = {
  // Figma `Review/Logo` (Clutch) = the live clutch.svg, 67×46.
  clutch: { name: 'Clutch', profile: socialUrl('clutch'), logo: clutchLogo },
  // (live) no Trustpilot variant in Figma; live trustpilot.svg, 86×46, same style.
  trustpilot: { name: 'Trustpilot', profile: socialUrl('trustpilot'), logo: trustpilotLogo },
};

export type Review = {
  text: string;
  author: string;
  /** 1–5 */
  rating: number;
  platform: ReviewPlatform;
  link: string;
};

/** Clutch share link of one review (the id is the number in `#review-<id>`). */
const clutchReview = (id: number) =>
  `https://clutch.co/go-to-review/55bc3941-d282-4453-bec6-920f88ac7a5e/${id}`;

export const REVIEWS: Review[] = [
  {
    // Sep 25, 2026 (Torsten Därr)
    text: 'What stands out about Varti Studio is their high-level technical execution, human empathy, and value alignment.',
    author: 'Co-Founder, UNO.TEAM',
    rating: 5,
    platform: 'clutch',
    link: clutchReview(490651),
  },
  {
    // Sep 15, 2026 (Emmanuel Chiappini)
    text: 'We chose them over other options because of their high ratings and good value for cost.',
    author: 'Head of Community, Stepful',
    rating: 5,
    platform: 'clutch',
    link: clutchReview(487905),
  },
  {
    // Jan 22, 2026 (anonymous reviewer)
    text: 'Varti Studio’s clear communication and quality of work are impressive.',
    author: 'CEO, Software Company',
    rating: 5,
    platform: 'clutch',
    link: clutchReview(431422),
  },
  {
    // Apr 9, 2025 (Taras Oliinyk)
    text: 'They were a professional team and high quality for a good price.',
    author: 'CEO, U1CORE',
    rating: 5,
    platform: 'clutch',
    link: clutchReview(365885),
  },
];

/** Studio profile for the Clutch badge under the section paragraph (live footer). */
export const CLUTCH_PROFILE = REVIEW_PLATFORMS.clutch.profile;
