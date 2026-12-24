/**
 * Blog helpers (block B0): sorted posts, SEO title / description, related articles,
 * the service each article links to, and the reserved root slugs.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { SERVICE_NAV, serviceLabel, servicePath, type ServiceSlug } from './services';

export type Post = CollectionEntry<'blog'>;

export const BLOG_TITLE_SUFFIX = ' | Varti Studio Blog';

/** Newest first. */
export async function getPosts(): Promise<Post[]> {
  return (await getCollection('blog')).sort((a, b) => +b.data.date - +a.data.date);
}

/** Cards per page in the /blog grid (Figma 3 × 2). */
export const BLOG_PAGE_SIZE = 6;

/** Number of "Top articles" links on /blog page 1. */
export const BLOG_TOP_COUNT = 3;

/** The newest article = the large "Recent post" card on /blog page 1. */
export const latestPost = (posts: Post[]): Post | undefined => posts[0];

/**
 * "Top articles": the ones flagged `topArticle` (by `topOrder`, then newest first); fewer than
 * `count` → filled with the newest of the rest. `posts` must be newest first.
 */
export function topPosts(posts: Post[], count = BLOG_TOP_COUNT): Post[] {
  const flagged = posts
    .filter((p) => p.data.topArticle)
    .sort((a, b) => (a.data.topOrder ?? Infinity) - (b.data.topOrder ?? Infinity) || +b.data.date - +a.data.date)
    .slice(0, count);
  const rest = posts.filter((p) => !flagged.includes(p));
  return [...flagged, ...rest].slice(0, count);
}

/** Grid on every page: all articles except the latest one (it has the large card). */
export const gridPosts = (posts: Post[]): Post[] => posts.slice(1);

/** Total list pages (>= 1); the grid holds `BLOG_PAGE_SIZE` per page. */
export const blogPageCount = (posts: Post[]): number =>
  Math.max(1, Math.ceil(gridPosts(posts).length / BLOG_PAGE_SIZE));

/** Grid posts of page `page` (1-based). */
export const blogPagePosts = (posts: Post[], page: number): Post[] =>
  gridPosts(posts).slice((page - 1) * BLOG_PAGE_SIZE, page * BLOG_PAGE_SIZE);

/** Page 1 lives at /blog, the rest at /blog/page/N (no trailing slash). */
export const blogPagePath = (page: number): string => (page <= 1 ? '/blog' : `/blog/page/${page}`);

export const BLOG_TITLE = 'Design Blog — UI/UX Tips and Guides';
export const BLOG_DESCRIPTION =
  'Articles from the Varti Studio team: UI/UX design guides, web and mobile app design tips, branding advice, and startup design culture.';

export const postHref =(post: Post) => `/${post.id}`;

/** <title>: `seoTitle` (full title), else "<headline> | Varti Studio Blog". */
export const postSeoTitle = (post: Post) => post.data.seoTitle ?? `${post.data.title}${BLOG_TITLE_SUFFIX}`;

/** Meta description: `seoDescription`, else `excerpt`. */
export const postDescription = (post: Post) => post.data.seoDescription ?? post.data.excerpt;

/** The service page each article points to at its end. */
export const POST_SERVICE: Record<string, ServiceSlug> = {
  'top-10-common-mistakes-in-mobile-app-design': 'mobile-application-design',
  'ultimate-guide-to-mobile-app-design': 'mobile-application-design',
  'how-to-create-an-online-store-a-comprehensive-guide': 'website-design-services',
  'how-to-create-a-one-page-website': 'website-design-services',
  'how-to-design-a-logo-from-start-to-finish-complete-guide': 'branding-and-identity',
  'case-study-varti-studio-identity-and-website-design': 'website-design-services',
  'color-in-web-design-psychology-of-color-and-its-impact-on-consumer-behavior': 'website-design-services',
  'design-and-startup-culture-how-design-helps-startups-grow': 'branding-and-identity',
  'responsive-design-vs-adaptive-design-whats-the-difference': 'website-design-services',
};

export function postService(post: Post) {
  const slug = POST_SERVICE[post.id];
  if (!slug) throw new Error(`data/blog.ts: no service mapped for article "${post.id}"`);
  return { slug, label: serviceLabel(slug), href: servicePath(slug) };
}

/**
 * Two other articles: same service first, then closest in date (deterministic).
 */
export function relatedPosts(post: Post, all: Post[], count = 2): Post[] {
  const service = POST_SERVICE[post.id];
  return all
    .filter((p) => p.id !== post.id)
    .sort((a, b) => {
      const sa = POST_SERVICE[a.id] === service ? 0 : 1;
      const sb = POST_SERVICE[b.id] === service ? 0 : 1;
      if (sa !== sb) return sa - sb;
      const da = Math.abs(+a.data.date - +post.data.date);
      const db = Math.abs(+b.data.date - +post.data.date);
      return da - db || a.id.localeCompare(b.id);
    })
    .slice(0, count);
}

/**
 * Root-level URLs an article slug must never take (pages, services, redirected live paths).
 * The build fails in `pages/[slug].astro` when an article uses one.
 */
export const RESERVED_SLUGS: ReadonlyArray<string> = [
  ...SERVICE_NAV.map((s) => s.slug),
  'services',
  'about-us',
  'contacts',
  'projects',
  'blog',
  'cookies-policy',
  'privacy-policy',
  'terms-and-conditions',
  '404',
  'index',
  // live paths redirected in public/_redirects
  'homepage',
  'homepage-dev',
  'our-projects',
  'category',
  'tag',
  'sitemap',
  'sitemap-index',
  'sitemap_index',
  'robots',
];
