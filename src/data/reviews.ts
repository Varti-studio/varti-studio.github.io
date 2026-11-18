/**
 * Home "Our customers love what we do" reviews (layout: Figma qwFb1FZdeyem4FdRrPxkGT, desktop
 * 336:251 / mobile 339:2003).
 *
 * Figma shows one review; all 8 reviews, their order, authors and ratings come from the live
 * home slider. Texts are verbatim — including the live "…" truncations (LOUIS, Vincent Chen)
 * and the "Amazing team" first line (`\n` = live `<br>`).
 * `link` = the studio's profile on the review's platform (owner's brief; live footer URLs).
 * The live slider linked to the single reviews instead:
 *   Lizzie Matusov  https://www.trustpilot.com/reviews/63d0aecd4b01fb3f548c16c4
 *   Solactivy       https://clutch.co/profile/varti-studio#review-180165
 *   DonorSee        https://clutch.co/profile/varti-studio?page=1#review-178161
 *   Lytics AS       https://clutch.co/profile/varti-studio#review-178155
 *   Hue Beauty      https://clutch.co/profile/varti-studio#review-24322
 *   LOUIS           https://www.trustpilot.com/reviews/625142ac2b3c3c43cfcd809e
 *   Zach Lowden     https://www.trustpilot.com/reviews/61781aac234f1b1fe56560dd
 *   Vincent Chen    https://www.trustpilot.com/users/6177d7f8359f4b0012047c0e
 */
import type { ImageMetadata } from 'astro';
import clutchLogo from '../assets/images/logo-clutch.svg';
import trustpilotLogo from '../assets/images/logo-trustpilot.svg';

export type ReviewPlatform = 'clutch' | 'trustpilot';

export const REVIEW_PLATFORMS: Record<
  ReviewPlatform,
  { name: string; profile: string; logo: ImageMetadata }
> = {
  // Figma `Review/Logo` (Clutch) = the live clutch.svg, 67×46.
  clutch: { name: 'Clutch', profile: 'https://clutch.co/profile/varti-studio', logo: clutchLogo },
  // (live) no Trustpilot variant in Figma; live trustpilot.svg, 86×46, same style.
  trustpilot: {
    name: 'Trustpilot',
    profile: 'https://www.trustpilot.com/review/varti-studio.com',
    logo: trustpilotLogo,
  },
};

export type Review = {
  text: string;
  author: string;
  /** 1–5 */
  rating: number;
  platform: ReviewPlatform;
  link: string;
};

const clutch = REVIEW_PLATFORMS.clutch.profile;
const trustpilot = REVIEW_PLATFORMS.trustpilot.profile;

export const HOME_REVIEWS: Review[] = [
  {
    text: 'Amazing team\nI was recommended to Varti from another startup, and I can’t imagine where we’d be without them. The team is incredible. We’ve been working with them for ~4mo now, and their quality and speed is unparalleled. They iterate quickly, which gives us the opportunity to make adjustments in real time to deliver a great experience for our users. They’re also super responsive, even across timezones. I am so thankful for them!',
    author: 'Lizzie Matusov',
    rating: 5,
    platform: 'trustpilot',
    link: trustpilot,
  },
  {
    text: 'Varti Studio is still working on the web app’s UX, but the client’s first impression is very positive. Their team impressed the client with their initial analog drafts, excellent requirement management, and effective communication.',
    author: 'Manager, Solactivy',
    rating: 5,
    platform: 'clutch',
    link: clutch,
  },
  {
    text: 'As a result of collaboration, Varti Studio successfully increased the company’s user satisfaction, retention, and conversion. The team effectively handled communication and workflow, which the client highly recommend. Moreover, they demonstrated friendliness and excellent UI/UX prowess.',
    author: 'CEO & Head of Product, DonorSee',
    rating: 5,
    platform: 'clutch',
    link: clutch,
  },
  {
    text: 'Their speed of delivery, quality of work, and easy communication are impressive.',
    author: 'CTO, Lytics AS',
    rating: 5,
    platform: 'clutch',
    link: clutch,
  },
  {
    text: 'What impressed me the most is that Varti truly felt like an extension of our team.',
    author: 'Hue Beauty',
    rating: 5,
    platform: 'clutch',
    link: clutch,
  },
  {
    text: 'I was very lucky to have found Varti Studio online. They were very ease to contact and had a detailled look over our brief. The results are really great and are glad to have chosen them as our partner for this project. We believe…',
    author: 'LOUIS',
    rating: 5,
    platform: 'trustpilot',
    link: trustpilot,
  },
  {
    text: 'Olga, Yuliia, and Liza did timely and excellent work for us across multiple projects and we are very pleased with the outcome. Highly recommend!',
    author: 'Zach Lowden',
    rating: 5,
    platform: 'trustpilot',
    link: trustpilot,
  },
  {
    text: 'We are a Taiwanese Legal-Tech startup and have worked with Olga and the team of Varti on the renovation of our website. The communication was clear and they are always there to help. Both UI/UX design was delivered in…',
    author: 'Vincent Chen',
    rating: 5,
    platform: 'trustpilot',
    link: trustpilot,
  },
];

/** Studio profile for the Clutch badge under the section paragraph (live footer). */
export const CLUTCH_PROFILE = clutch;
