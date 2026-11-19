# Varti Studio — website

## Project overview
Migration of the Varti Studio design-studio website ([varti-studio.com](https://varti-studio.com)) from WordPress to a static Astro site hosted on Cloudflare Pages.

- **Figma** is the source of truth for visuals, text and imagery (delivered block by block, or whole pages for similar page types).
- **Live site** is the reference for structure, behaviour, URL paths and SEO data (titles, descriptions, slugs, dates).

Communication with the owner: **Ukrainian**, concise. Code, comments and this file: **English**.

## Stack & commands
- Astro (latest stable), TypeScript strict, `output: 'static'`, `trailingSlash: 'never'`, `build.format: 'file'`.
- Plain CSS in Astro components + global tokens (`src/styles/tokens.css`). No Tailwind, no UI libraries.
- Content Collections (Markdown) for blog and projects.
- Images via `astro:assets` (`<Image>` / `<Picture>`): width/height, lazy loading, optimisation.
- Fonts self-hosted only (woff2 in `src/assets/fonts`, `@font-face` in `src/styles/fonts.css`, preloaded in `BaseLayout`). No Google Fonts CDN.
  - **Urbanist** (variable 100–900, latin) — body/UI. **Encode Sans Expanded 900** (latin) — display headings. Both SIL OFL (licenses next to the files).
- Analytics: Google Tag Manager `GTM-P77B255` (`src/components/seo/GTM.astro`).
- Inquiry form endpoint: `PUBLIC_FORM_ENDPOINT` env var (service TBD; see `.env.example`).
- Hosting: Cloudflare Pages (to be configured). Redirects in `public/_redirects`.
- Dependencies: `astro`, `@astrojs/sitemap`. Do not add others without a stated reason.
- Requires Node `>=22.23.4` (see `package.json` `engines`).

```bash
npm install
npm run dev      # dev server, http://localhost:4321
npm run build    # static build to dist/
npm run preview  # serve dist/ locally
```

Breakpoints follow the **live site** (literal values in `@media`, list kept in `tokens.css`): mobile `<661` (fixed px, Figma 375 frame; planet from 481px, glows up to 480px; `<=359` live tweaks), tablet `661–1023` (full desktop nav, desktop layout frozen at its 1024 size + live readability tweaks + our type floors; extra tweaks at `661–768`); large phones `481–660` get a few own layout tweaks (see “In-between adaptive”), desktop `>=1024` (Figma 1440 frame, fluid).

**Fluid desktop scaling (>= 1024px).** The 1440 frame is the 1:1 reference; every desktop size (type, spacing, gaps, radii, component dimensions, container) scales linearly with `100vw`, unbounded — no px caps, no `clamp()`:
`calc(BASE_1024 + DELTA * ((100vw - 1024px) / 4096))`, `BASE_1024 = S·1024/1440`, `DELTA = S·5120/1440 − BASE_1024` (exactly `S` at 1440).
- Everything is written in design pixels of the 1440 frame: `calc(N * var(--px))` — scale tokens in `tokens.css` (`--text-*`, `--lh-*`, `--space-*`, `--header-h-desktop`, `--btn-*`, shadows) and one-off component dimensions alike.
- **Exception — page container** (`.container`, owner's request): copies the live site's `.wrap` — full width on mobile, `90%` up to `1172px` at 768–1440, `81.388%` above 1440, `16px` side padding always (1140px content at 1440).
- `--px` = `1px` on mobile, `0.711111px` on tablet (frozen at 1024, as on the live site), and `calc(0.711111px + 2.844444 * ((100vw - 1024px) / 4096))` on desktop.
- `--vw-px` = `100vw / 1440` at every width (equals `--px` from 1024): for things the live site scales with the screen everywhere — hero planet/orbit (live: full-width banner video) and the header logo on tablet.
- Tablet readability tweaks (live): button 14px / 40px high (tokens), hero paragraph 14px (Figma `body-m`), max 400px; at 661–768: hero heading 32px, indent 60px, nav labels 12px / sub 10px, nav gap 70px, logo 29.87px. Like the live site, paragraph and button jump to the fluid size at 1024.
- Mobile-only values (mobile H1, mobile body, overlay menu labels, gutters) are fixed px tokens. Only 1px hairlines and focus outlines stay static.
- Raster images on desktop need `widths` up to ~4× the 1440 size and a `vw`-based `sizes` (e.g. planet: `43.0556vw`).
- Figma 1920 frame `Home_page_desktop_1920`: original file node `2749-3552` (Starter team — MCP rate-limited); **use the copy in the Pro team file `qwFb1FZdeyem4FdRrPxkGT`, node `332:1937`** (banner `332:2008`). Full 1440 page frame with page-level glows: `Home_page_desktop_1440_new` (`336:128`, banner `336:201`); the hero spot is its `fire-left` (`336:198`).
- The temporary fixed/fluid comparison toggle was removed (owner): fluid scaling is the only mode.

## Folder structure
```
public/                 robots.txt, _redirects, favicon (served as-is)
src/
  assets/fonts/         self-hosted woff2
  assets/images/        images exported from Figma (2x), processed by astro:assets
  components/Header.astro  global header (in BaseLayout): desktop nav + Services dropdown, mobile/tablet overlay menu
  components/Footer.astro  global footer (in BaseLayout): contacts, socials, footer nav + Services dropdown, legal links
  components/ContactModal.astro  global "Contact us" pop-up (in BaseLayout): <dialog> wrapping ui/ContactForm
  components/sections/  one component per page section (HomeHero, ...)
  components/ui/        small reusable pieces (Button, CarouselArrows, ContactForm, IndustryCard, PostCard, ProjectCard, ReviewCard, ...)
  components/seo/       SEO.astro (meta/OG/Twitter/canonical), GTM.astro, OrganizationSchema.astro (home JSON-LD)
  config/site.ts        site-wide constants (URL, name, GTM id, default description, email, location)
  content/blog/         articles (*.md, file name = live slug)
  content/projects/     case studies (*.md, file name = live slug)
  content.config.ts     collection schemas
  data/navigation.ts    header + footer menu (Services list, top links), legal links, current-page helpers
  data/socials.ts       studio profiles (footer icons + Organization `sameAs`; review platform URLs)
  data/services.ts      service pages data (slug, H1, SEO)
  data/taxonomies.ts    project filters: Industries, Services
  data/industries.ts    Home industries carousel cards
  data/projects.ts      Home projects carousel (live projects, covers in assets/images/projects)
  data/reviews.ts       Home reviews (live texts), review platforms (Clutch / Trustpilot profiles)
  data/advantages.ts    Home advantages ("Partner with Varti Studio today")
  layouts/              BaseLayout (head + body), ServiceLayout (shared services template),
                        PlaceholderLayout (TEMPORARY, until a page's design lands)
  pages/                routes (see URL map)
  styles/               tokens.css, reset.css, global.css
```

## Form rules
- Form controls always use the site font: `reset.css` sets `font: inherit; color: inherit` on `input, button, textarea, select, optgroup`. Never override it with a UA / system font; set only size / weight / colour from tokens. The browser's default (serif) font must never show anywhere.
- No `placeholder` attribute: every field has a real `<label for>` (floating label in `ui/ContactForm.astro`).
- Own validation (`novalidate`), errors linked with `aria-invalid` + `aria-describedby`.

## Design rules
- Figma is the source of truth. Use **exact** frame values: font family/weight/size/line-height/letter-spacing, colors, spacing, radii, shadows, dimensions.
- Do not invent values or "improve" the design.
- Recurring values go into `tokens.css` (colors, type scale, spacing, radii, shadows). Check for an identical/similar token before adding one. Components use tokens, not raw values.
- Missing or contradictory info (no mobile frame, unclear hover states, etc.) → **ask** before implementing. If a mobile frame is missing, propose an adaptation and mark it clearly as our own decision.
- Text and images come only from Figma. Export images at 2x.
- Where Figma has no frame/state, the owner may point to the **live site** as the reference; such values are marked `(live)` in code/tokens, our own adaptations `(our decision)`.
- Each section = its own component in `src/components/sections/`. Small elements in `src/components/ui/`. Reuse before creating new components.

## Figma workflow (per block)
1. Fetch via Figma MCP for the given `node-id`: `get_design_context`, `get_variable_defs`, `get_screenshot`.
2. Use the frame's values strictly (see Design rules).
3. Extract recurring values to `tokens.css`; reuse existing tokens.
4. Ask about anything missing/contradictory; for missing mobile frames propose an adaptation and label it as our decision.
5. Take all text and images from Figma; export images at 2x (`astro:assets` optimises).
6. For articles and case studies: slugs, publish dates and SEO title/description from the live site.
7. Sections → `src/components/sections/`; small elements → `src/components/ui/`.
8. Check for an existing component before creating a new one.
9. After each block: short report (done / tokens & components added / needs review / questions), update the Progress log below, then `git commit`.

## URL map
All paths have **no trailing slash**.

| Path | Source | Notes |
|---|---|---|
| `/` | `pages/index.astro` | Home |
| `/website-design-services`, `/mobile-application-design`, `/web-application-design`, `/branding-and-identity`, `/graphics-and-illustration`, `/user-experience-expertise`, `/2d-3d-animation`, `/white-label` | `pages/<slug>.astro` → `layouts/ServiceLayout.astro` + `data/services.ts` | Single shared services template |
| `/projects` | `pages/projects/index.astro` | Filters (Industries, Services) + "Load more" (live: 6 per load) |
| `/projects/[slug]` | `pages/projects/[slug].astro` | Case study, `content/projects` |
| `/blog` | `pages/blog/index.astro` | Article list |
| `/blog/page/2` | `pages/blog/page/2.astro` | Static for now → paginated `[page].astro` once page size is known |
| `/[slug]` | `pages/[slug].astro` | Articles at root, `content/blog` |
| `/about-us`, `/contacts`, `/cookies-policy`, `/privacy-policy`, `/terms-and-conditions` | `pages/<slug>.astro` | |
| 404 | `pages/404.astro` | `noindex`, excluded from sitemap |

Static routes win over `[slug].astro`; a blog slug must never equal a page slug.

**Redirects** (`public/_redirects`, 301): `/homepage` → `/`, `/homepage-dev` → `/`, `/our-projects` → `/projects`, `/category/*` → `/blog`, `/tag/*` → `/projects`, `/projects/tag-*` & `/projects/cat-*` & `/projects/page/*` (live filter/paging URLs) → `/projects`, `/sitemap.xml` & `/sitemap_index.xml` → `/sitemap-index.xml`.

**Sitemap**: `@astrojs/sitemap` → `/sitemap-index.xml` (referenced in `public/robots.txt`).

## SEO rules
- Every page: unique `title` and `description` (passed to `BaseLayout` → `SEO.astro`). Missing description prints a build warning and falls back to the site default — fix before launch.
- Exactly one `<h1>` per page.
- **Headings must read correctly as plain text** (`textContent`, crawlers, screen readers). Astro compresses whitespace between tags, so: separate sibling `<span>`s inside a heading with `{' '}`; put a space before every `<br />` (`Partner With <br />Varti`) — trailing spaces at a line end are not rendered, so nothing changes visually. Check: `h.textContent` of every heading has no glued words.
- **No decorative / animated text inside headings or other indexable text.** Animated values are drawn with CSS (`::after { content: attr(data-…) / '' }`, the `/ ''` alt text keeps it out of the accessibility tree); the DOM always holds only the final value (e.g. `<h3>5+ years of experience</h3>`).
- Every meaningful image has `alt`; decorative images use `alt=""`.
- Slugs, publish dates and meta (title/description) for articles and case studies come from the live site.
- **Home meta = owner's copy** (not live): title "Varti Studio — UI/UX Design Agency for Startups & SaaS", description "Ukrainian UI/UX design studio: websites, mobile and web apps, branding and AI visuals. 100+ projects for startups, fintech, e-commerce and SaaS." (`pages/index.astro`). Keep titles ≲ 60 and descriptions ≲ 160 characters.
- Live `<title>` is hard-coded to "Varti Studio" by the WP theme; the real SEO titles are the AIOSEO `og:title` values — those are used as `title`/`seoTitle`.
- Canonical = `https://varti-studio.com` + path, no trailing slash (home = bare origin). `/blog/page/2` uses a self-referencing canonical (live points to `/blog`).
- OG/Twitter: `summary_large_image`, `og:locale en_US`, `og:site_name` from `config/site.ts`.

### Known SEO gaps (from live site)
- No meta description on live: `/about-us`, `/contacts`, `/blog`, `/blog/page/2`, `/projects`, and projects `slimmys-fitness`, `gallery-of-art`, `10-food-app`, `easy-way`, `logofolio`, `nft-digital-gallery`.
- 6 older projects (listed above) are not shown in the live `/projects` list → `listed: false`; their Industries/Services are unknown.

## Block decisions (not in Figma)
- **Header** (block 1): fixed; hides on scroll down, shows on scroll up; `rgb(24 24 24 / .9)` background after scroll (live). Full nav from 661px, menu button + overlay below (live breakpoints); the overlay only animates after a user toggle, not when crossing 661.
- **Services dropdown** (live): white 312px panel, 2px orange top border, 18px Medium items, hover/current → orange ExtraBold with `/ ` prefix; opens on hover/click, closes on Esc/outside click.
- **Mobile/tablet menu** (live): full-screen overlay, 26px Bold labels, Services as accordion; menu icon (Figma geometry) morphs into ×. Live socials/fire decorations not added.
- **Nav current page** (live): sub-label replaced by a 50×2 orange glowing bar.
- **Button secondary** (live, owner's request): Regular 14px label, width from 25px padding (135.6×40 @1440). Hover: fill fades (0.3s); white 1px frame — top and right lines are always there (hidden by the fill), bottom grows 50%→100% (0.2s linear), then the left line grows bottom-up (0.2s, delay 0.2s); reverse order on leave.
- **Home hero**: H1 = eyebrow `<span>` + heading; eyebrow orange `#F65933` (owner's request; Figma has Secondary/Red), Figma Regular 400 and Figma gap 16 to the heading; heading like the live site: line-height 1.2 (1.192 mobile), "ATTENTION" indented by the shared indent (`--hero-indent`: 105 @1440 / 60 at 661–768 / 56 mobile / 25 at <=359), heading→paragraph 32 (desktop units); left spot from 481px = Figma 1440 `fire-left` (336:198), scaled with the viewport like the live banner video; "Scroll down" arrow bobs constantly (live: 4s ease-in-out, up 20%); mobile uses desktop copy (“…” quotes) and Urbanist Light for "Scroll down" (owner). Planet has a straight vertical cut 302px into the circle (`clip-path`), the same in the 1440 and 1920 frames. Figma 1920 uses «…» quotes; we keep “…” (owner's earlier decision). Tablet (661–1023): desktop layout frozen at the 1024 size (H1 35.6px; 32px at <=768) with live tweaks (paragraph 14px, button 40px); planet scales with the viewport from 481px (live). The `fire-left` spot is not clipped at the hero bottom (hero uses `overflow-x: clip`; planet/mobile glows stay clipped in `.hero__fx`) and spills into Services (owner).
- **Home services** (block 2, Figma 336:167 / mobile 339:1964): caption "Let’s create something amazing" is the H2 (styled as Figma). One `<ul>`, one `<li><a>` per service (data: `HOME_SERVICES` in `data/services.ts`); slashes `aria-hidden`; desktop rows exactly as Figma via empty `aria-hidden` break `<li>`s (DOM order = desktop rows). Mobile: centred column in the mobile-frame (nav) order via CSS `order`, no slashes. From 661px the rows scale with `--vw-px` (= `--px` from 1024) so the tablet keeps the Figma composition (our decision); caption/paddings use `--px`. <=359px: names 22px (our decision). Hover / `:focus-visible`: orange, `color` transition 0.3s; global focus outline kept. Transparent background (hero glow shows through).
- **Home industries** (block 3, Figma 336:225 / mobile 339:1977): `HomeIndustries.astro` + `ui/IndustryCard.astro`, data `HOME_INDUSTRIES` in `data/industries.ts`. H2 + one H3 per card; descriptions always in the HTML (closed desktop cards hide them with CSS only). Texts: Startups/Fintech from Figma, eCommerce/SaaS/CRM from live (no Figma copy); names as in Figma ("eCommerce"). Behaviour (live + Figma, owner confirmed): >= 661px one card open at a time (Startups by default), opened by click / Enter / Space via a transparent stretched `<button>` (`aria-expanded`, labelled by the H3); hover / focus on a closed card → 1px `--color-white-60` frame; width/height 0.3s, text fades in after 0.3s (live). < 661px: every card open, toggles `display: none`, no arrows (mobile frame, live). Carousel = native scroll (focusable `role="region"`), scroll-snap (mandatory on mobile, proximity from 661), scrollbar hidden (live); bleeds to the viewport's right edge, end padding aligns the last card with the container edge (our decision). Arrows: scroll to next/previous card start; `aria-disabled` + 0.2 opacity at the ends, hover orange + 5px shift (live). A newly opened, partly hidden card scrolls into view (our decision). Mobile cards stretch to equal height, min 328 (our decision). Tablet: open card `height: auto` (live). `fire` glow (336:226) desktop/tablet only, anchored to the right edge. Figma cursor (336:248) not implemented. Arrows are the shared `ui/CarouselArrows.astro` (also used by Home projects).
- **Home projects** (block 4, Figma 336:143 / mobile 339:1988): `HomeProjects.astro` + `ui/ProjectCard.astro`, data `HOME_PROJECTS` in `data/projects.ts`. Layout from Figma; **projects, order and covers from the live home carousel** (owner): Healhub, Happy New Year, NeoBank, Bookish (selected on load = live `initialSlide: 3`), Watch Store, Interior design studio. Live home links are unpublished WP posts (404) → public case slugs (`healhub`, `neobank-2`, `bookish`, `watch-store-2`, checked against `content/projects` at build time); Happy New Year / Interior design studio → their Behance galleries (owner; new tab). Covers: live originals 1616² (`assets/images/projects`). H2 "Our projects"; each name is a visually hidden H3; alt "<Name> - <type>". Selected 480 / mobile 204 with `Shadow/Project`; others 264 / 130 under Figma `dark_bg` (`--color-overlay` + 2px / mobile 1px backdrop blur), bottom-aligned (live), gap 40 / 12. Desktop: selected right edge = container edge; mobile: centred. Track moves by `--index × (small + gap)`; track, size, overlay and shadow 0.3s ease (live slick `speed: 300`), off under reduced motion. Infinite loop (owner, live slick `infinite`): one set of clones before and one after the real cards (`aria-hidden`, `tabindex=-1`, no H3, empty alt); a move into a clone animates, then on `transitionend` / before the next move the track jumps (`.is-jumping`, no transitions) to the same project in the real set. Arrows (>= 661px) are never disabled. Click on a dimmed card selects it, the selected one opens its link (live `focusOnSelect`); keyboard focus selects (our decision); swipe / drag ≥ 40px = one step (our decision). Mobile `fire` glow (339:1989) < 661px only; from 661px the page-level `fire` spot (336:142 in `Home_page_desktop_1440_new`, behind the title, design px, spills 164 above the block) (owner). "View all" = `Button` `primary-border` → `/projects` (owner; live → Behance): Figma frame = the shared `.btn` lines at rest, Regular label (owner; Figma SemiBold), fixed width `--btn-w-border` (107), hover = the secondary frame animation without fill (our decision). Figma's right card sitting 31px lower is treated as a mock-up slip.
- **Home reviews** (block 5, Figma Pro copy 336:251 / mobile 339:2003; Starter original 5126:32365 rate-limited): `HomeReviews.astro` + `ui/ReviewCard.astro`, data `HOME_REVIEWS` in `data/reviews.ts`. H2 "Our customers / love what we do"; each review = `<figure>` (`<blockquote>` + `<figcaption>`: author, Figma `Rate` component 353:4037 (variant per rating, inline SVG) + visually hidden "Rated N out of 5", platform logo). No Review schema. **8 reviews, order, authors from the live slider; texts verbatim** (incl. live "…" truncations of LOUIS / Vincent Chen and Lizzie's "Amazing team" line). Platform logo → studio profile from the live footer (owner; live linked single reviews — URLs in a comment in `reviews.ts`), new tab. Clutch logo = Figma `Review/Logo` (= live clutch.svg); Trustpilot logo from live (no Figma variant). **Badge** under the paragraph = live "Review us on Clutch" widget (owner) as a static SVG (`clutch-review-us.svg`, widget 270×45 + live white backing 274×49 offset 6px → 280×55, fixed px at every width like live) → Clutch profile; no widget script. Slider **with ends** (owner, Figma): arrows (>= 661px) disabled at the ends; swipe / drag ≥ 40px (our decision); autoplay 6s (live, owner approved): after the last review back to the first; paused off screen / hidden tab / mouse hover / keyboard focus inside, off under reduced motion, manual step restarts the 6s, `aria-live` off while playing (our decisions); track 100% per step, 0.5s ease (live `speed: 500`); cards stretch to the tallest review (live), Figma 300 / 268 = min height; hidden slides `inert`, slides labelled "N of 8". **Progress** (owner: live logic, Figma geometry): 5 indicators, fixed px like live (4px items, gap 8; 6px / gap 6 above 1440), active one 142 wide (0.3s); orange part (radius 2, glow not clipped) grows linearly over the 6s interval (live) and is the autoplay timer (Web Animations; pausing freezes it): reviews 1–2 → 1–2 (0→100%), 3…n-2 → middle one ((s-2)→(s-1))/(n-4), n-1/n → 4–5; visual only. From 661px the slider column and card geometry scale with `--vw-px` (live 38.54vw); card text 14/18 on tablet (live), name/stars `--px`; column gap 29 `--vw-px` (live 2.01vw). Heading wraps to 3 lines at ~661–760px (as live). Glows: desktop `fire` 336:250 (>= 661), mobile 339:2040 (< 661), right-anchored.
- **Home advantages** (block 6, Figma 336:290 / mobile 339:2039): `HomeAdvantages.astro`, data `HOME_ADVANTAGES` in `data/advantages.ts` (texts from Figma). H2 "Partner With / Varti Studio Today" (explicit break); one `<ul>`, each `<li>` = `<h3>` (value + label as block spans with a space between → "5+ years of experience") + `<p>`. >= 661: 4-column grid, Figma gap 30 (live 48), h3 `py-7`, description max 245, everything in `--px`; tablet description 14/21 (live). Mobile: one column, every item `min-height: 170px` 40 apart (Figma boxes, owner; live uses natural heights); H2 22px at <=359 (live `.title-3`). Glows: desktop = the hero `fire-left` asset/geometry (Figma 336:316 is the same ellipse), centre (46.714, 637.552) of the section, `--px`; **not clipped vertically** (owner): section has `overflow-x: clip` only, glow runs ~250 design px into the next block. Mobile glow 339:2040 = reviews mobile glow asset/geometry. **Counter** (owner approved; live has none, timing our decision): numeric values (5+, 100+, `data-counter`) count up from 0 over 1.5s, ease-out cubic, once, when the value is fully in view (IntersectionObserver threshold 1). The real text stays in the DOM (SEO, screen readers, no-JS) and is only made transparent (`is-counting`); the counting number is a CSS `::after` from `data-count` (no extra text node — the H3 always reads "5+ years of experience"), both removed at the end. Off under reduced motion.
- **Home AI banner** (block 7, Figma 336:1599 / mobile 339:2062; hidden `Group 39954` / `Frame 11` ignored): `HomeAiBanner.astro`, texts inline (single use). Logo = the header `logo.svg` (decorative, `aria-hidden`; its `id`s were removed so the twice-inlined SVG has no duplicate ids), H2 "AI Visuals", paragraph, `Button` secondary "Let's talk" → Contact pop-up (`data-contact-modal`, `/contacts` without JS). Button = our shared secondary (live typography), not Figma's 140-wide SemiBold, as in the hero; Figma mobile label "SenD" = mock-up slip. **Collage** = one pre-rendered transparent image per breakpoint (Figma renders of `Frame 2147223801` 336:1614 / 339:2126 clipped to the banner): 3 rotated email mock-ups with ~20 masked photos, gradients, shadows and tiny text in fonts we don't ship → rebuilding from parts would be heavy and less exact; its text is picture, not content. Desktop file 809×380 design px (4x export) at banner x 331 (incl. shadow bleed) → top-right corner; mobile 343×337 at 0,0. Manual `<picture>` (`getImage`, WebP with alpha, lazy), `alt` "AI-generated product visuals for Chris Collins perfumes: …"; `widths` 1x–4x limited to the file size. Box: `--color-white-03` fill, 1px `--color-grey` border drawn over the image (image at -1px, clipped by `overflow: hidden`); Figma positions include the inside stroke → paddings minus 1px. Content left edge = title: 56 / 24 (Figma 55–56.5 / 22–24, our decision); paragraph line-height 17 (Figma "normal"). Spacing: 120 desktop units above (after `about_us`), 0 on mobile; 0 below (the next block sets its own top padding). **Tablet 661–1023** (owner): desktop composition frozen at 1024, paragraph 14px / 297px (our decision), box grows (`min-height`), collage stays right of the text (never more than 22 design px into it, = Figma) and is cropped on its right side (`object-fit: cover`, top-left). **Mobile** (owner): collage scales with the banner width (exactly Figma at 375), content below it via padding-top in % of the width.

- **Home recent posts** (block 8, Figma 336:318 / mobile 339:2312): `HomeBlog.astro` + `ui/PostCard.astro` (shared with the future `/blog` list). H2 "Recent posts"; one `<ul>`, each card = ONE `<a>` (image → category `<p>` → title `<h3>`), `aria-labelledby` = the title, so the link name is the post title (our decision). **Temporary** `POSTS` array in `HomeBlog.astro` (TODO: 3 latest from `getCollection('blog')`); slugs checked against `content/blog` at build time; titles/images from Figma, category "Design" static text, alts ours (descriptions of the 3D illustrations). Full title in the HTML, clamped to 3 lines by CSS (`line-clamp`). Images = Figma fills (3000² downscaled to 1200² = 4x, `assets/images/blog/<slug>.png`), `<Image>` lazy, `widths` 260–1200. Card 360×489 / mobile 280×420, image 300 / 260 at top 10 in every card (Figma desktop drifts 10 / 8 / −2 — slip, our decision). **2px stroke = inset `box-shadow`**, not `border`: browsers floor fractional border widths (2 × 0.99999px → 1px at 1440). Hover (live `.recent_posts-item:hover`, = Figma's first card): `--color-white-03` fill, 0.3s. >= 661: 3-column grid, gap 30, 200 above (after the AI banner), 80 title→cards→button; "View all" (`primary-border` → `/blog`) = shared 107 width (`--btn-w-border`) at every size, as in Home projects (owner; Figma desktop 148 = slip). **Tablet 661–1023**: 3 columns like live; columns are narrower than the frozen 1024 composition → image capped to the card minus the 10 inset, card height auto (live). **Mobile**: native horizontal scroller with mandatory snap, bleeds to the viewport's right edge (as Home industries), 56 top / bottom, 48 title→cards→button. Glow `fire` 336:346 (Starter 5126-32460, own asset `fire-blog.svg`) under the button, >= 661 only (owner), centre-anchored, not clipped vertically (section `overflow-x: clip`). Bottom spacing to the footer (Figma 140) — with the footer block.

- **Footer** (block 9, global; Figma 336:347 / mobile 339:2325 + 339:3567): `components/Footer.astro` in `BaseLayout`. `<footer>`: H2 "Get in touch with us by"; `<dl>` Email (`mailto:` from `SITE.email`) / Location (text); socials `<ul>` from `data/socials.ts` (live URLs, Figma order; `<a aria-label="Varti Studio on …" target="_blank" rel="noopener">`, inline 32×32 SVGs in `assets/images/social/`, `currentColor`; Figma LinkedIn is a masked bitmap → vector "in" mark in the same 22×20 box, our decision); "Contact us" = `Button` primary-border 140×40 (`--btn-w-contact`, owner; Figma 142) → `/contacts`; `<nav aria-label="Footer">` from `data/navigation.ts` (shared with the header) >= 661 only (mobile frame has none, owner); copyright `©<build year>. With ♥ from Varti Studio` (heart `aria-hidden` + visually hidden "love") + legal links. Desktop = Figma in design px; tablet frozen at 1024, menu wraps right-aligned (owner, row gap 24 ours), columns 48 apart (ours); bottom bar 14px / heart 16 / gap 20 below 1024 (live). Mobile: legal links centred one column (Figma's sideways offsets = slip, ours), above the copyright (live). Services dropdown = the header's white panel, downward (owner), hover / click, Esc / outside click / focus leaving closes. Hover / focus = orange 0.3s (ours). VA circle (`Place_for_animation`) static: `--color-silver-02` circle + 4x Figma export of `Group 15` (`footer-va.png`, dotted texture), animation later. Glows: desktop `fire` 336:348 (rotated 14° + flipped), mobile 339:2326 (same) + 339:3566 (rotated 50.5°); each SVG centred on the ellipse centre from its Figma transform; glow layer may spill 100px above the footer, clipped at the page bottom. Home blog → footer 140 (desktop units). Organization JSON-LD (`OrganizationSchema.astro`, home only): name, url, email, address country, `sameAs` = socials.

- **Glow spots** (all `fire-*.svg`, our decision): the Figma blur showed 8-bit banding rings on the dark background → every filter ends with a dither (two zero-mean `feTurbulence` noises, gated to where the glow exists, ±~1 level). Geometry unchanged; empty corners stay fully transparent.
- **In-between adaptive** (owner asked for our own; mobile < 481 = Figma 375 and desktop >= 1024 unchanged): tablet 661–1023 keeps the frozen layout but text tokens get floors in `tokens.css` (body-l 14/21, eyebrow / caption 12, nav 14 + sub 11, title-s 16/20, contact 16/20, menu items 16; review name 14, post category 12); header links size to their text; advantages 2×2; blog = the mobile scroller (280 cards) at 661–768, 3 columns from 769. Large phones 481–660: project cards scale with the viewport (`130/204/12 ÷ 375 × 100vw`, ProjectCard + HomeProjects in sync), advantages 2 columns, industries lead / review text capped at 520px.
- **Contact us pop-up** (Figma `Pop_up` 370:446 → window 370:1708; mobile `Pop_up_mobile` 370:1717 — next to the desktop frame; field states `Master/Text_field` 353:4068; error look = owner screenshot): `components/ContactModal.astro` (once in `BaseLayout`) + `ui/ContactForm.astro`.
  - **Triggers**: any element with `data-contact-modal` — now Home hero "Contact us", footer "Contact us", AI banner "Let's talk". They keep `href="/contacts"`: without JS, or with Ctrl/Cmd/Shift/middle click, they navigate. The header "Contacts" item and Home services links are plain links. To add a trigger: `<Button href="/contacts" data-contact-modal>…</Button>`. Never opens by itself.
  - **Dialog**: native `<dialog>` + `showModal()` (focus trap, inert page), `aria-labelledby` → H2 "Contact Us". On open the dialog itself is focused (`autofocus` + `tabindex=-1`, no outline) — no field is active (owner); Tab reaches Name. Closes via "Back to the site", Esc (`cancel` handled), backdrop click (press + release outside the window). All paths run one `close()` (the `close` event is a late task — not relied on): unlock scroll, focus back to the trigger. Scroll lock = `html.is-modal-open` (`overflow: hidden` + `padding-right` = scrollbar width, also on the fixed header; not `scrollbar-gutter` — it changes `100vw`, i.e. the fluid scale). Entry fade + scale 0.96→1, 0.2s (our decision), off under reduced motion. Values kept between openings (our decision). **Never scrolls** (owner): from 661px the dialog has its own `--px` = min(page `--px`, (100dvh − 32) / 702) and re-declares the root scale tokens it uses (`--text-display-m`, `--text-body-l`, `--lh-body-l`, `--text-caption`, `--text-button`, `--btn-h`, `--btn-pad-x`; tablet keeps its floors), so it shrinks to fit short screens (1:1 at 1440×1024). Mobile stays fixed px; `max-height` + inner scroll remain only as a fallback for phones shorter than ~676px.
  - **Geometry**: desktop = Figma 937×700 in design px (title 40 Encode 900 orange, subtitle 16/24, fields column 480, SEND 170×40, Back box 41, 56 top/bottom); mobile = Figma 343 (100% − 32) × 644, 24 sides, title 26, subtitle Light 14/20, fields 295, SEND full width; wrappers 80/80/144 (mobile 72/76/124) = 16 label zone + field 48 / 128 (mobile 108, Figma scaled-instance 110 = slip) + error zone, 4 apart. Tablet = frozen 1024 + type floors. Backdrop `--color-backdrop` (Figma `Dark_bg` 86%).
  - **Fields**: white, 0.6px `--color-grey` inset-shadow stroke (fractional borders get floored), text Urbanist 16 (mobile 14/18) grey. Floating label = `<label for>`: in the field when empty, 12px `--color-grey-60` (our decision: Grey 60%, as `Opasity/White_60` on dark) centred 6 above the box on focus / filled / autofill; JS toggles `.is-filled`; without JS labels stay above. No focus outline / frame on an active field (owner): the floated label and caret show focus.
  - **Errors** (owner screenshot, not the master's red border + icon): `--color-red` #FF5959 12px, centred, 4 below the field; texts in `ContactForm.astro` (`data-error-*`). Shown after a submit attempt, or on blur of a field the user typed into (our decision: autofocus / tabbing through is not interaction); a shown error updates live while typing (disappears once valid). Email = browser `type=email` check + `x@y.tld` regex (our decision). Failed submit → focus first invalid field. Mobile: a shown error grows its gap to 14px so it never touches the next label (our decision).
  - **Buttons**: SEND = `Button` `accent-border` (orange Bold label, orange frame of the shared `.btn` shape; Figma 1.5 design px, 1px on mobile where Figma's 0.6 can't render crisply); Back = `Button` `text` (black SemiBold, no frame, hover orange — our decision). `.btn` frame colour / width are custom props (`--btn-line`, `--btn-line-w`).
  - **Submit**: not wired (owner: decide later). A valid submit only dispatches `contact-form:valid` (bubbles, `detail` = FormData).
  - **Form on another page** (e.g. `/contacts`): `<ContactForm id="contacts-form" />` — the `id` must be unique per page (prefixes field / error ids); the script initialises every `[data-contact-form]`. Styles are for a white background; the dark page variant (Figma master `Master/Text_field`: #181818 field, white text, White_20 / White_60 labels) is to be added with the Contacts design. Slot `after` takes extra controls under SEND.
- **Scroll reveal** (owner; timing ours): `[data-reveal]` on every Home section except the hero (LCP) and on the global footer; fades up once (`opacity` + `translateY(--reveal-shift: 40px)`, `--duration-slow` 0.6s, ease-out) when its top enters the lower 90% of the viewport (`IntersectionObserver`, script in `BaseLayout`). Hidden only under `.js` (inline script in `<head>`, before paint) and `prefers-reduced-motion: no-preference`; no JS / reduced motion / print → always visible.

## TODO
- Home services: **Webflow**, **AI Visual Content**, **AI Engineering** link to `/contacts` — no pages yet; point them to their own pages once they exist (`HOME_SERVICES` in `src/data/services.ts`).
- Home projects: **Happy New Year** and **Interior design studio** link to Behance — switch to case slugs if those cases get published (`HOME_PROJECTS` in `src/data/projects.ts`). Owner to review the alt "types" (esp. NeoBank).
- Home reviews: autoplay has no visible pause button (Figma has none; hover / focus pause only) — strict WCAG 2.2.2 wants one. Badge links to the Clutch profile (live widget's text part opened "leave a review"). Owner may want single-review links instead of profiles (`data/reviews.ts`).
- Home AI banner: **Let's talk** opens the Contact pop-up (`href="/contacts"` without JS) — decide whether it should point to the AI Visual Content page once that exists (`HomeAiBanner.astro`). Collage files are the owner's 4x Figma exports (desktop 3236×1520, mobile 1372×1349); a re-export of the same area drops in without code changes.
- Home recent posts: replace the temporary `POSTS` array (`HomeBlog.astro`) with the 3 latest posts from the blog collection (covers/alts from the entries); real categories with the blog page.
- Contact pop-up / form: wire submit (`PUBLIC_FORM_ENDPOINT`, service TBD) + "Thanks for your application" state (design pending); put `ContactForm` on `/contacts` with its design (dark field variant from the Figma master); no honeypot / spam protection yet (depends on the service).
- Footer: VA circle animation (to be discussed); Organization JSON-LD has no `logo` yet (needs a raster >= 112×112); copyright year is the build year (rebuild each year).

## Progress log
Statuses: `done` / `in progress` / `waiting for design`.

| Block / page | Status | Notes |
|---|---|---|
| Project scaffold (Astro, routes, SEO, GTM, sitemap, robots, redirects) | done | Placeholder pages via `PlaceholderLayout` |
| Design tokens (`tokens.css`) | in progress | Colors, type scale, layout, motion from block 1; fluid desktop scaling (>= 1024); extended per block |
| Fonts | done | Urbanist (variable) + Encode Sans Expanded 900, self-hosted |
| Favicon set | in progress | `public/favicon.svg` + `favicon-56.png` (56×56, Figma `Logo` component, owner's files). SVG: V is `#181818` on light browser themes via `prefers-color-scheme` (owner's decision); PNG fallback keeps the white V. Pending: apple-touch-icon 180×180 |
| Header / navigation | done | `components/Header.astro`; dropdown/mobile menu/hover from live site |
| Footer | done | `components/Footer.astro`, `data/navigation.ts`, `data/socials.ts`, Organization JSON-LD; VA circle static (animation later) |
| Inquiry form (+ "Thanks for your application" state) | in progress | Contact pop-up done (`ContactModal.astro`, `ui/ContactForm.astro`, Button `accent-border` / `text`; triggers: hero, footer, AI banner). Pending: submit (`PUBLIC_FORM_ENDPOINT`), thanks state, form on `/contacts` |
| Home `/` | in progress | Block 1 hero done (`HomeHero.astro`, `ui/Button.astro`); block 2 services done (`HomeServices.astro`, hero "Scroll down" → `#services`); block 3 industries done (`HomeIndustries.astro`, `ui/IndustryCard.astro`); block 4 projects done (`HomeProjects.astro`, `ui/ProjectCard.astro`, `ui/CarouselArrows.astro`, Button `primary-border`); block 5 reviews done (`HomeReviews.astro`, `ui/ReviewCard.astro`, `data/reviews.ts`); block 6 advantages done (`HomeAdvantages.astro`, `data/advantages.ts`, count-up for 5+ / 100+); block 7 AI banner done (`HomeAiBanner.astro`, collage images 4x); block 8 recent posts done (`HomeBlog.astro`, `ui/PostCard.astro`, temporary posts array); owner feedback round: Regular `primary-border` label, glow dither, in-between adaptive, scroll reveal; next sections pending |
| Services template (8 pages) | waiting for design | |
| Projects list `/projects` (filters, load more) | waiting for design | |
| Case study `/projects/[slug]` (16) | waiting for design | Stubs with live metadata |
| Blog list `/blog`, `/blog/page/2` | waiting for design | |
| Article `/[slug]` (9) | waiting for design | Stubs with live metadata |
| About us | waiting for design | |
| Contacts | waiting for design | |
| Cookies / Privacy / Terms | waiting for design | |
| 404 | waiting for design | |
| Cloudflare Pages setup | waiting for design | Later |
