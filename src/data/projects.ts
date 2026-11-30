/**
 * Home "Our projects" carousel (layout: Figma qwFb1FZdeyem4FdRrPxkGT, desktop 336:143 /
 * mobile 339:1988).
 *
 * Projects, order and covers come from the live home carousel (owner's decision), not from the
 * Figma covers. Live order; NeoBank is selected on load (owner).
 * Live home links point to unpublished WP posts (404), so internal links use the public case
 * slugs; "Interior design studio" has no public case → not a link (owner: no Behance links on the
 * project cards), its alt type follows its Behance title. "Coming soon" is a placeholder until the
 * owner sends the project.
 * Covers: live originals, 1616×1616 (≥ 2× the 480px selected size).
 * `type` completes the alt: "<name> - <type>".
 */
import type { ImageMetadata } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import type { Service } from './taxonomy';
import healhub from '../assets/images/projects/healhub.jpg';
import placeholder from '../assets/images/projects/placeholder.jpg';
import neobank from '../assets/images/projects/neobank.jpg';
import bookish from '../assets/images/projects/bookish.jpg';
import watchStore from '../assets/images/projects/watch-store.jpg';
import interiorDesignStudio from '../assets/images/projects/interior-design-studio.jpg';

export type HomeProject = {
  name: string;
  type: string;
  cover: ImageMetadata;
} & (
  | { /** case study in `content/projects` → `/projects/<slug>` */ slug: string; href?: never }
  | { /** other internal link */ href: string; slug?: never }
  | { /** no page to open: the card is not a link */ slug?: never; href?: never }
);

export const HOME_PROJECTS: HomeProject[] = [
  { name: 'Healhub', type: 'medicine search mobile app design', slug: 'healhub', cover: healhub },
  // Placeholder until the owner provides the project; internal link, same tab.
  { name: 'Coming soon', type: 'new project', href: '/projects', cover: placeholder },
  { name: 'NeoBank', type: 'banking web app design', slug: 'neobank-2', cover: neobank },
  { name: 'Bookish', type: 'reader mobile app design', slug: 'bookish', cover: bookish },
  {
    name: 'Watch Store',
    type: 'e-commerce website design',
    slug: 'watch-store-2',
    cover: watchStore,
  },
  {
    name: 'Interior design studio',
    type: 'studio website UX/UI design',
    cover: interiorDesignStudio,
  },
];

/** Card selected on load in the service and case carousels (live `initialSlide: 3`, owner). */
export const HOME_PROJECTS_INITIAL = 3;

/** Home starts on NeoBank (owner). */
export const HOME_CAROUSEL_INITIAL = HOME_PROJECTS.findIndex((p) => p.slug === 'neobank-2');

/** One card of the projects carousel (`sections/ProjectsCarousel.astro`, Home + service pages). */
export type CarouselProject = {
  name: string;
  alt: string;
  /** without it the card is not a link */
  href?: string;
  cover: ImageMetadata;
};

/** Home carousel items; every internal link must point to an existing case study (build check). */
export async function homeCarouselProjects(): Promise<CarouselProject[]> {
  const caseSlugs = new Set((await getCollection('projects')).map((entry) => entry.id));
  return HOME_PROJECTS.map((project) => {
    if (project.slug !== undefined && !caseSlugs.has(project.slug)) {
      throw new Error(`HOME_PROJECTS: no case study "${project.slug}" in content/projects`);
    }
    return {
      name: project.name,
      alt: `${project.name} - ${project.type}`,
      href: project.slug !== undefined ? `/projects/${project.slug}` : project.href,
      cover: project.cover,
    };
  });
}

/* ------------------------------------------------------------------------------------------------
 * /projects list (block P0): data from `content/projects` (schema in `content.config.ts`).
 * ---------------------------------------------------------------------------------------------- */

export type Project = CollectionEntry<'projects'>;

/** All projects in display order (`order` ascending). Fails the build on a duplicate `order`. */
export async function getProjects(): Promise<Project[]> {
  const projects = (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
  projects.forEach((p, i) => {
    const prev = projects[i - 1];
    if (prev && prev.data.order === p.data.order) {
      throw new Error(`content/projects: "${prev.id}" and "${p.id}" share order ${p.data.order}`);
    }
  });
  return projects;
}

/**
 * Service page projects carousel: the projects tagged with `service` (taxonomy value), in display
 * order; no service = all projects (White Label, owner).
 */
export const getServiceProjects = async (service?: Service): Promise<Project[]> =>
  (await getProjects()).filter((p) => !service || p.data.services.includes(service));

/** A collection entry as a carousel card. */
const carouselItem = (p: Project): CarouselProject => ({
  name: p.data.title,
  alt: p.data.coverAlt,
  href: projectHref(p),
  cover: p.data.carouselCover ?? p.data.cover,
});

/** Case study "Our latest projects" (block P5): the list order (= live), without the current one. */
export const getLatestCarousel = async (currentId: string, count = 6): Promise<CarouselProject[]> =>
  (await getProjects())
    .filter((p) => p.id !== currentId)
    .slice(0, count)
    .map(carouselItem);

/** Fewer matching projects than this → the service carousel shows the `featured` ones (owner). */
export const SERVICE_CAROUSEL_MIN = 3;

/**
 * Service page carousel (block S4): the service's projects in display order, or the `featured`
 * ones when fewer than SERVICE_CAROUSEL_MIN match (`filtered: false` → "View all" goes to the
 * unfiltered /projects, owner).
 */
export async function getServiceCarousel(
  service?: Service,
): Promise<{ projects: CarouselProject[]; filtered: boolean }> {
  const matching = await getServiceProjects(service);
  const filtered = matching.length >= SERVICE_CAROUSEL_MIN;
  const list = filtered ? matching : (await getProjects()).filter((p) => p.data.featured);
  return { filtered, projects: list.map(carouselItem) };
}

/** Projects with a case-study page of their own (`/projects/<slug>`). */
export const getCaseStudies = async () => (await getProjects()).filter((p) => p.data.hasCaseStudy);

/** Card link: the case study; none → the card is not a link (owner: no Behance links on cards). */
export const projectHref = (p: Project): string | undefined =>
  p.data.hasCaseStudy ? `/projects/${p.id}` : undefined;

/**
 * Card tag line (block P2, owner): first service → industries → the other services, comma-separated
 * ("Web App, Finance, Product Design") — the order most Figma cards use.
 */
export const projectTags = (p: Project): string => {
  const [first, ...more] = p.data.services;
  return [first, ...p.data.industries, ...more].join(', ');
};
