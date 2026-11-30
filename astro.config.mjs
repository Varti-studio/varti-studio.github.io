// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';

// https://astro.build/config
export default defineConfig({
  site: 'https://varti-studio.com',
  output: 'static',
  // URLs must match the live WordPress site exactly: no trailing slashes.
  trailingSlash: 'never',
  build: {
    // `/about-us` -> `about-us.html` (Cloudflare Pages serves it at `/about-us`).
    format: 'file',
  },
  integrations: [
    // Case study bodies (src/content/projects/*.mdx, block P4b).
    mdx(),
    sitemap({
      filter: (page) => !/\/404(\.html)?$/.test(page),    }),
  ],
});
