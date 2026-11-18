/**
 * Home "Industries" carousel (Figma qwFb1FZdeyem4FdRrPxkGT, desktop 336:225 / mobile 339:1977).
 * Names from Figma. Texts: Startups (desktop frame) and Fintech (mobile frame) from Figma;
 * eCommerce, SaaS and CRM from the live site (no Figma copy).
 */
export interface Industry {
  /** Used for element ids (`industry-<id>-name` / `-text`). */
  id: string;
  num: string;
  name: string;
  text: string;
}

export const HOME_INDUSTRIES: Industry[] = [
  {
    id: 'startups',
    num: '01',
    name: 'Startups',
    text: "Our custom UI/UX design company often works with startups that have just entered the market and need an extraordinary visual style to compete with the market's giants. If you are planning to bring an innovative product to market, then we are exactly who you are looking for.",
  },
  {
    id: 'fintech',
    num: '02',
    name: 'Fintech',
    text: 'The finance industry is not only about numbers and bills but the convenient control of one’s assets in a pleasant visual environment. Our UI/UX design company has experience working with NFT platforms, cryptocurrency exchangers, banking apps, accountant software, and other up-to-date Fintech services.',
  },
  {
    id: 'ecommerce',
    num: '03',
    name: 'eCommerce',
    text: "We at Varti Studio understand how important aesthetics are in today's digital business. With a functional design created by our UI/UX design firm, you will impress potential customers with exquisiteness, elegance, and convenience and then approach them with a compelling offer.",
  },
  {
    id: 'saas',
    num: '04',
    name: 'SaaS',
    text: 'On-premise software is becoming history, giving way to cloud-based SaaS solutions. In this highly competitive niche, your product must stand out and be easy to use. Varti Studio ensures that your SaaS software meets both these criteria.',
  },
  {
    id: 'crm',
    num: '05',
    name: 'CRM',
    text: 'CRM is a powerful tool that can bring company management to a new level. With our experience and expertise, you will get an application with a convenient and functional design for the most effective use of all its features. Discover all the benefits of the CRM system with Varti Studio.',
  },
];
