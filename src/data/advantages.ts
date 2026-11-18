/**
 * Home "Partner with Varti Studio today" advantages (Figma qwFb1FZdeyem4FdRrPxkGT,
 * desktop `about_us` 336:290 / mobile `Fit` 339:2039). Texts verbatim from Figma.
 * `value` is kept apart from `label` so a counter animation can target it later
 * (5+, 100+ — pending the owner's approval).
 */
export interface Advantage {
  value: string;
  label: string;
  text: string;
}

export const HOME_ADVANTAGES: Advantage[] = [
  {
    value: '5+',
    label: 'years of experience',
    text: 'With years of experience, our team is capable of creating high-quality visuals that not only keep up with the latest trends but also position you as a market leader.',
  },
  {
    value: 'Fast',
    label: 'timely delivery & launch',
    text: 'Due to our workflow, the entire project is divided into milestones. We monitor the progress of each stage and thus ensure that your project is launched on time.',
  },
  {
    value: '100+',
    label: 'successful projects',
    text: 'As a proficient web design company, we’ve executed projects across various business spheres. This experience allows us to develop projects that are catered to the specifics of each industry.',
  },
  {
    value: 'Unique',
    label: 'custom approach',
    text: 'We offer personalized solutions to promote your brand by demonstrating the quality and value of your services.',
  },
];
