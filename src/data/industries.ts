/**
 * Home "Industries" carousel (Figma qwFb1FZdeyem4FdRrPxkGT, desktop 336:225 / mobile 339:1977).
 * Names from Figma. Texts: Startups (desktop frame) and Fintech (mobile frame) from Figma;
 * eCommerce, SaaS and CRM from the live site (no Figma copy); 06–15 = owner's copy (2026-12-18).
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
  {
    id: 'real-estate',
    num: '06',
    name: 'Real Estate',
    text: "Buying or renting property is one of the most important decisions in life, so the digital experience around it must inspire confidence. Our UI/UX design firm creates real estate websites, listing platforms, and property management systems with convenient search, rich visuals, and a clear path from the first view to the deal.",
  },
  {
    id: 'healthcare-wellness',
    num: '07',
    name: 'Healthcare & Wellness',
    text: "Healthcare and wellness products are about more than clicks. They have a direct impact on people's well-being. Our UI/UX design agency creates telemedicine platforms, clinic websites, fitness and meditation apps with clear, accessible, and intuitive interfaces. With Varti Studio, your product can earn users' trust from the very first screen and become a natural part of their daily routines.",
  },
  {
    id: 'entertainment-culture-media',
    num: '08',
    name: 'Entertainment, Culture & Media',
    text: "In the world of entertainment, attention is the main currency. Our creative UI/UX design studio develops streaming platforms, event websites, online magazines, and cultural projects that captivate the audience and make them come back again and again. Let Varti Studio turn your content into an unforgettable experience.",
  },
  {
    id: 'crypto-nft',
    num: '09',
    name: 'Crypto & NFT',
    text: "The world of crypto and NFT is fast, bold, and constantly changing, and its products deserve the same visual style. Our UI/UX design company creates crypto wallets, exchanges, and NFT marketplaces where complex blockchain processes become simple and secure for any user. With Varti Studio, your project will stand out in the Web3 space.",
  },
  {
    id: 'communication-technologies',
    num: '10',
    name: 'Communication Technologies',
    text: "Communication is at the heart of any business and any relationship. Our digital product design company designs messengers, video conferencing tools, and collaboration platforms that make communication fast, smooth, and pleasant. With a functional design by Varti Studio, your users will stay connected without any barriers.",
  },
  {
    id: 'ecology-green-energy',
    num: '11',
    name: 'Ecology & Green Energy',
    text: "Caring for the planet is no longer a trend but a responsibility of modern business. Our UI/UX design agency creates websites and apps for eco-initiatives, renewable energy companies, and sustainability projects that inspire people to act. Varti Studio helps your green mission sound loud and clear.",
  },
  {
    id: 'edtech',
    num: '12',
    name: 'EdTech',
    text: "Learning should be inspiring, not exhausting. Our digital product design company creates educational platforms, online courses, and learning apps that keep students engaged and motivated until the very last lesson. With Varti Studio, your knowledge will reach users in the most convenient and enjoyable form.",
  },
  {
    id: 'beauty-fashion',
    num: '13',
    name: 'Beauty & Fashion',
    text: "In the beauty and fashion industry, the first impression is everything. Our creative UI/UX design studio develops online stores and brand websites that reflect your brand's style and make customers fall in love with it at first sight. Varti Studio knows how to turn aesthetics into sales.",
  },
  {
    id: 'delivery',
    num: '14',
    name: 'Delivery',
    text: "For delivery services, every minute and every click matter. Our UI/UX design company creates food and parcel delivery apps, courier dashboards, and order tracking systems that make placing orders quick and tracking deliveries simple. With Varti Studio, your customers can place orders easily and know exactly when to expect their deliveries.",
  },
  {
    id: 'travel',
    num: '15',
    name: 'Travel',
    text: "Travel begins long before the trip itself: it starts with the first visit to your website or app. Our UI/UX design agency creates booking platforms, travel guides, and tour services with inspiring visuals and an easy planning process. Let Varti Studio make your users fall in love with the journey from the very first screen.",
  },
];
