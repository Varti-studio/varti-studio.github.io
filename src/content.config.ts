import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { INDUSTRIES, SERVICES } from './data/taxonomy';
import { SERVICE_SLUGS } from './data/services';

/**
 * Blog articles (served at the site root: /<slug>). Block B0.
 * - `slug` must equal the file name = live URL (checked in `generateId`); it must also not clash
 *   with a page / service slug (checked in `pages/[slug].astro`, list in `data/blog.ts`).
 * - `title` = the on-page H1. `seoTitle` = the full <title> when "<title> | Varti Studio Blog"
 *   would exceed 60 characters. `excerpt` (<= 160) doubles as the meta description unless
 *   `seoDescription` is set.
 * - Body: Markdown, no H1, starts at H2, no skipped levels; images by relative path (astro:assets).
 */
const blog = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/blog',
    generateId: ({ entry, data }) => {
      const id = entry.replace(/\.md$/, '');
      if (data.slug !== id) {
        throw new Error(`content/blog/${entry}: slug "${String(data.slug)}" must equal the file name "${id}"`);
      }
      return id;
    },
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      /** Live WP publish date. */
      date: z.coerce.date(),
      /** Live WP modified date. */
      updated: z.coerce.date().optional(),
      excerpt: z.string().min(1).max(160),
      category: z.string().min(1).default('Design'),
      cover: image(),
      coverAlt: z.string().min(1),
      topArticle: z.boolean().default(false),
      seoTitle: z.string().min(1).max(60).optional(),
      seoDescription: z.string().min(140).max(160).optional(),
      author: z.string().min(1).default('Varti Studio'),
    }),
});

/**
 * Projects (/projects list + /projects/<slug> case studies). Block P0.
 * - `slug` must equal the file name (checked in `generateId`, the build fails otherwise).
 * - `services` / `industries` accept only the values from `data/taxonomy.ts`.
 * - `hasCaseStudy: false` → no page of its own, the card links to `behanceUrl` (required then).
 * - Case studies need `seoTitle` + `seoDescription` (live AIOSEO values).
 */
const projects = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/projects',
    generateId: ({ entry, data }) => {
      const id = entry.replace(/\.md$/, '');
      if (data.slug !== id) {
        throw new Error(`content/projects/${entry}: slug "${String(data.slug)}" must equal the file name "${id}"`);
      }
      return id;
    },
  }),
  schema: ({ image }) =>
    z
      .object({
        /** Card name + case H1 (live site names, owner). */
        title: z.string().min(1),
        /** Live slug (= file name, = URL). */
        slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
        /** Position in the /projects list (ascending, unique — checked in `getProjects`). */
        order: z.number().int().positive(),
        cover: image(),
        /** Optional higher-quality cover for the service page carousels (S4); defaults to `cover`. */
        carouselCover: image().optional(),
        coverAlt: z.string().min(1),
        services: z.array(z.enum(SERVICES)).min(1),
        industries: z.array(z.enum(INDUSTRIES)).default([]),
        hasCaseStudy: z.boolean(),
        behanceUrl: z
          .string()
          .regex(/^https:\/\/www\.behance\.net\/\S+$/, 'behanceUrl must be a https://www.behance.net/… URL')
          .optional(),
        /** Shown in the Home projects carousel. */
        featured: z.boolean().default(false),
        seoTitle: z.string().min(1).optional(),
        seoDescription: z.string().min(1).optional(),
        /** Live WP publish / modified dates. */
        pubDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
      })
      .superRefine((p, ctx) => {
        if (!p.hasCaseStudy && !p.behanceUrl) {
          ctx.addIssue({ code: 'custom', path: ['behanceUrl'], message: 'behanceUrl is required when hasCaseStudy is false' });
        }
        if (p.hasCaseStudy && (!p.seoTitle || !p.seoDescription)) {
          ctx.addIssue({ code: 'custom', path: ['seoTitle'], message: 'case studies need seoTitle and seoDescription' });
        }
      }),
});

/**
 * Service pages (one template: `pages/[service].astro`). Block S0.
 * - Frontmatter only; `slug` must equal the file name and be one of `SERVICE_SLUGS`.
 * - Every section except the hero is optional: no data → the section is not rendered.
 * - `\n` in a step / expertise title = a line break in the source (Figma or the live page).
 * - Section headings that are the same on every page ("Work process", "Technology stack", …)
 *   live in the template; only the ones that differ per page are fields.
 */
const nonEmpty = z.string().trim().min(1);

const services = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/services',
    generateId: ({ entry, data }) => {
      const id = entry.replace(/\.md$/, '');
      if (data.slug !== id) {
        throw new Error(`content/services/${entry}: slug "${String(data.slug)}" must equal the file name "${id}"`);
      }
      return id;
    },
  }),
  schema: ({ image }) =>
    z
      .object({
        slug: z.enum(SERVICE_SLUGS),
        /** On-page H1. */
        title: nonEmpty,
        heroText: nonEmpty,
        heroImage: image().optional(),
        heroImageAlt: nonEmpty.optional(),
        workProcess: z
          .object({
            intro: nonEmpty,
            steps: z
              .array(z.object({ number: z.string().regex(/^\d{2}$/), title: nonEmpty, description: nonEmpty }))
              .length(6),
          })
          .optional(),
        /** "We also work with tools such as …" (Website Design, White Label). */
        tools: z.object({ title: nonEmpty, items: z.array(nonEmpty).min(1) }).optional(),
        /** Projects carousel heading; the section renders only when it is set. */
        projectsTitle: nonEmpty.optional(),
        /** Filters the carousel (taxonomy value); none = latest projects unfiltered (White Label). */
        projectsService: z.enum(SERVICES).optional(),
        /** Tool names; icons by name in `data/tools.ts` (no icon → placeholder). */
        techStack: z.array(nonEmpty).min(1).optional(),
        expertise: z
          .object({
            text: nonEmpty,
            items: z.array(z.object({ title: nonEmpty, text: nonEmpty })).length(4),
          })
          .optional(),
        faq: z.array(z.object({ question: nonEmpty, answer: nonEmpty })).min(1).optional(),
        seoTitle: nonEmpty,
        seoDescription: nonEmpty,
      })
      .superRefine((s, ctx) => {
        if (s.heroImage && !s.heroImageAlt) {
          ctx.addIssue({ code: 'custom', path: ['heroImageAlt'], message: 'heroImageAlt is required with heroImage' });
        }
        if (s.projectsService && !s.projectsTitle) {
          ctx.addIssue({ code: 'custom', path: ['projectsTitle'], message: 'projectsService needs projectsTitle' });
        }
      }),
});

export const collections = { blog, projects, services };
