import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { industryKeys, serviceKeys } from './data/taxonomies';

/**
 * Entry id = file name = URL slug from the live site.
 * `title` is the on-page H1; `seoTitle` is the live <title>/og:title (AIOSEO).
 */

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      seoTitle: z.string(),
      description: z.string(),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
    }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      seoTitle: z.string(),
      // Some live case studies have no meta description yet — fill before launch.
      description: z.string().optional(),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      industries: z.array(z.enum(industryKeys)).default([]),
      services: z.array(z.enum(serviceKeys)).default([]),
      /** Position in the /projects list (ascending). */
      order: z.number().optional(),
      /** false = page exists but is not shown in the /projects list (mirrors live site). */
      listed: z.boolean().default(true),
      cover: image().optional(),
      coverAlt: z.string().optional(),
    }),
});

export const collections = { blog, projects };
