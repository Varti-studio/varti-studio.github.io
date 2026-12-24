/**
 * Projects: one source for every list and card — the `content/projects` collection (Home carousel,
 * /projects grid, service and case carousels).
 */
import type { ImageMetadata } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import type { Service } from './taxonomy';

/** One card of the projects carousel (`sections/ProjectsCarousel.astro`, Home + service pages). */
export type CarouselProject = {
  name: string;
  alt: string;
  /** without it the card is not a link */
  href?: string;
  cover: ImageMetadata;
};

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
export const getServiceProjects = async (
  service?: Service,
  exclude?: Service,
  keep: string[] = [],
): Promise<Project[]> =>
  (await getProjects()).filter(
    (p) =>
      (!service || p.data.services.includes(service)) &&
      !(exclude && p.data.services.includes(exclude) && !keep.includes(p.id)),
  );

/** Card picture, the same everywhere: the 1616² art when the entry has it, else the list cover. */
export const projectCover = (p: Project): ImageMetadata => p.data.carouselCover ?? p.data.cover;

/** A collection entry as a carousel card. */
const carouselItem = (p: Project): CarouselProject => ({
  name: p.data.title,
  alt: p.data.coverAlt,
  href: projectHref(p),
  cover: projectCover(p),
});

/** Card selected on load in the service and case carousels (live `initialSlide: 3`, owner). */
export const CAROUSEL_INITIAL = 3;

/** Home starts on NeoBank (owner). */
const HOME_INITIAL_ID = 'neobank-2';

/** The `featured` projects in display order. */
const getFeatured = async (): Promise<Project[]> => (await getProjects()).filter((p) => p.data.featured);

/** Home carousel (block P3): the featured projects + the index of the card selected on load. */
export async function getHomeCarousel(): Promise<{ projects: CarouselProject[]; initial: number }> {
  const featured = await getFeatured();
  return {
    projects: featured.map(carouselItem),
    // NeoBank no longer featured → the first card
    initial: Math.max(featured.findIndex((p) => p.id === HOME_INITIAL_ID), 0),
  };
}

/** Case study "Our latest projects" (block P5): the list order (= live), without the current one. */
export const getLatestCarousel = async (currentId: string, count = 6): Promise<CarouselProject[]> =>
  (await getProjects())
    .filter((p) => p.id !== currentId)
    .slice(0, count)
    .map(carouselItem);

/** Most cards a service page carousel shows (owner, 2026-12-18). */
export const SERVICE_CAROUSEL_MAX = 7;

/** Fewer matching projects than this → the service carousel shows the `featured` ones (owner). */
export const SERVICE_CAROUSEL_MIN = 3;

/**
 * Service page carousel (block S4): the service's projects in display order, or the `featured`
 * ones when fewer than SERVICE_CAROUSEL_MIN match (`filtered: false` → "View all" goes to the
 * unfiltered /projects, owner).
 */
export async function getServiceCarousel(
  service?: Service,
  exclude?: Service,
  keep: string[] = [],
): Promise<{ projects: CarouselProject[]; filtered: boolean }> {
  const matching = await getServiceProjects(service, exclude, keep);
  const filtered = matching.length >= SERVICE_CAROUSEL_MIN;
  const list = filtered ? matching : await getFeatured();
  return { filtered, projects: list.slice(0, SERVICE_CAROUSEL_MAX).map(carouselItem) };
}

/** Projects with a case-study page of their own (`/projects/<slug>`). */
export const getCaseStudies = async () => (await getProjects()).filter((p) => p.data.hasCaseStudy);

/** Card link: the case study, else `externalUrl` (new tab); none → not a link, no hover (owner). */
export const projectHref = (p: Project): string | undefined =>
  p.data.hasCaseStudy ? `/projects/${p.id}` : p.data.externalUrl;

/**
 * Card tag line (block P2, owner): first service → industries → the other services, comma-separated
 * ("Web App, Finance, Product Design") — the order most Figma cards use.
 */
export const projectTags = (p: Project): string => {
  if (p.data.tags) return p.data.tags;
  const [first, ...more] = p.data.services;
  return [first, ...p.data.industries, ...more].join(', ');
};
