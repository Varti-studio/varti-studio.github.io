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
      /** Wide art for the large /blog card (live `fp.png`, cropped planet); falls back to `cover`. */
      coverFeatured: image().optional(),
      /** Phone version of the large /blog card image (live `fp-mobile.png`); falls back to `cover`. */
      coverMobile: image().optional(),
      coverAlt: z.string().min(1),
      /** Live reading time in minutes, when the word-count estimate differs from the site. */
      readingMinutes: z.number().int().positive().optional(),
      /** "Top articles" on /blog (3 shown); fewer than 3 flagged → filled by date. */
      topArticle: z.boolean().default(false),
      /** Order among the flagged ones (ascending); unset → by date, newest first. */
      topOrder: z.number().int().positive().optional(),
      seoTitle: z.string().min(1).max(60).optional(),
      seoDescription: z.string().min(140).max(160).optional(),
      author: z.string().min(1).default('Varti Studio'),
    }),
});

/**
 * Projects (/projects list + /projects/<slug> case studies). Block P0.
 * - `slug` must equal the file name (checked in `generateId`, the build fails otherwise).
 * - `services` / `industries` accept only the values from `data/taxonomy.ts`.
 * - `hasCaseStudy: false` → no page of its own, the card is not a link (`behanceUrl` is kept as the
 *   source gallery, not rendered). Case studies need it
 *   too ("View on Behance" at the end of the page), plus `subtitle` and `tagline`.
 * - Case studies need `seoTitle` (<= 60), `seoDescription` (140–160, unique — checked in
 *   `pages/projects/[slug].astro`), `ogImage` and `serviceLink`.
 */
const projects = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/projects',
    generateId: ({ entry, data }) => {
      const id = entry.replace(/\.mdx?$/, '');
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
        /** Optional higher-resolution cover (/projects grid + carousels); defaults to `cover`. */
        carouselCover: image().optional(),
        coverAlt: z.string().min(1),
        services: z.array(z.enum(SERVICES)).min(1),
        industries: z.array(z.enum(INDUSTRIES)).default([]),
        hasCaseStudy: z.boolean(),
        /** Card tag line override (/projects); filters still use `services` / `industries`. */
        tags: z.string().min(1).optional(),
        /** No case study: the card opens this page in a new tab (owner). Without it the card is not a link. */
        externalUrl: z.string().url().optional(),
        behanceUrl: z
          .string()
          .regex(/^https:\/\/www\.behance\.net\/\S+$/, 'behanceUrl must be a https://www.behance.net/… URL')
          .optional(),
        /** Case header (block P5): the short line under the H1 (live hero line). */
        subtitle: z.string().min(1).optional(),
        /** Case header: the tags line (service, industry). */
        tagline: z.string().min(1).optional(),
        /** Case header: wide cover, 2x of 945×630. */
        coverWide: image().optional(),
        /** Phone version of the wide cover (Figma 343×250 composition); falls back to `coverWide`. */
        coverWideMobile: image().optional(),
        /** Shown in the Home projects carousel. */
        featured: z.boolean().default(false),
        /** Case <title>: "<Name> — <type of work> Case Study | Varti Studio" (block P4). */
        seoTitle: z.string().min(1).max(60).optional(),
        seoDescription: z.string().min(140).max(160).optional(),
        /** Case og:image, 1200×630 (`scripts/make-project-og.mjs`). */
        ogImage: image().optional(),
        /** Service page the case links to at its end. */
        serviceLink: z.enum(SERVICE_SLUGS).optional(),
        /** WP publish / modified dates = import dates: not shown, not in meta / JSON-LD (P4b). */
        pubDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
      })
      .superRefine((p, ctx) => {
        if (p.hasCaseStudy) {
          for (const field of ['seoTitle', 'seoDescription', 'ogImage', 'serviceLink', 'behanceUrl', 'subtitle', 'tagline'] as const) {
            if (!p[field]) ctx.addIssue({ code: 'custom', path: [field], message: `case studies need ${field}` });
          }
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
              .array(z.object({ number: z.string().regex(/^\d{2}$/), title: nonEmpty, description: nonEmpty.optional() }))
              .length(6),
          })
          .optional(),
        /** Expandable cards (AI Design, instead of `workProcess`). `\n` in `title` = line break,
         *  in `text` = new paragraph. "Learn more" expands a card with `howItWorks` / `bestFor` / hidden items. */
        whatWeDo: z
          .object({
            title: nonEmpty,
            intro: nonEmpty,
            items: z
              .array(
                z.object({
                  number: z.string().regex(/^\d{2}$/),
                  title: nonEmpty,
                  text: nonEmpty,
                  list: z.array(nonEmpty).min(1),
                  howItWorks: z.array(nonEmpty).min(1).optional(),
                  bestFor: nonEmpty.optional(),
                  // From 661px: list items shown while collapsed; `\n` in the title breaks there only.
                  collapsedItems: z.number().int().positive().optional(),
                  wideBreak: z.boolean().optional(),
                }),
              )
              .min(1),
          })
          .optional(),
        /** "We also work with tools such as …" (Website Design, White Label). */
        tools: z.object({ title: nonEmpty, items: z.array(nonEmpty).min(1) }).optional(),
        /** Projects carousel heading; the section renders only when it is set. */
        projectsTitle: nonEmpty.optional(),
        /** Filters the carousel (taxonomy value); none = latest projects unfiltered (White Label). */
        projectsService: z.enum(SERVICES).optional(),
        /** Leaves out projects that also carry this service tag (Website Design: no Webflow sites, owner). */
        projectsExclude: z.enum(SERVICES).optional(),
        /** Project ids kept even though `projectsExclude` would drop them. */
        projectsKeep: z.array(nonEmpty).optional(),
        /** Tool names; icons by name in `data/tools.ts` (no icon → placeholder). */
        techStack: z.array(nonEmpty).min(1).optional(),
        expertise: z
          .object({
            text: nonEmpty,
            items: z.array(z.object({ title: nonEmpty, text: nonEmpty })).length(4),
          })
          .optional(),
        faq: z.array(z.object({ question: nonEmpty, answer: nonEmpty })).min(1).optional(),
        /** /services catalog card. Without them: heroText, the expertise titles and heroImage. */
        cardDescription: nonEmpty.optional(),
        cardList: z.array(nonEmpty).min(1).max(5).optional(),
        cardImage: image().optional(),
        /** Top-left of the 500×500 image box, design px of the 1140 card (Figma `img` nodes). */
        cardImageX: z.number().optional(),
        cardImageY: z.number().optional(),
        /** JSON-LD Service.serviceType when it differs from the menu label. */
        serviceType: nonEmpty.optional(),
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

/**
 * Legal pages (/cookies-policy, /privacy-policy, /terms-and-conditions). Block L1.
 * - Body = the live WP text unchanged (`scripts/import-legal.mjs`); the studio email is the token
 *   `LEGAL_EMAIL`, replaced from `SITE.legalEmail` in `LegalLayout`.
 * - `updated` = live WP `modified` ("Last updated" under the H1).
 */
const legal = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/legal',
    generateId: ({ entry, data }) => {
      const id = entry.replace(/\.md$/, '');
      if (data.slug !== id) {
        throw new Error(`content/legal/${entry}: slug "${String(data.slug)}" must equal the file name "${id}"`);
      }
      return id;
    },
  }),
  schema: z.object({
    title: nonEmpty,
    slug: z.enum(['cookies-policy', 'privacy-policy', 'terms-and-conditions']),
    seoTitle: z.string().min(1).max(60),
    description: z.string().min(1).max(160),
    updated: z.coerce.date(),
    /** Live `.subtitle` line under the date (Terms only; not in the WP API content). */
    lead: nonEmpty.optional(),
  }),
});

export const collections = { blog, projects, services, legal };
