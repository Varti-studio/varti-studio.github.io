# Live site design reference

Computed styles and geometry of https://varti-studio.com, measured 2026-11-30 in headless Chrome at 375 / 768 / 1024 / 1440 / 1920 px.

## Files

- [typography.md](typography.md) — every text style, desktop and mobile
- [states-and-breakpoints.md](states-and-breakpoints.md) — hover / focus rules and media queries
- [comparison.md](comparison.md) — local build vs live (`node scripts/compare-live.mjs`; local data in `ours/`)

- [404.md](404.md) — https://varti-studio.com/this-page-does-not-exist
- [about-us.md](about-us.md) — https://varti-studio.com/about-us
- [article.md](article.md) — https://varti-studio.com/how-to-create-a-one-page-website
- [blog.md](blog.md) — https://varti-studio.com/blog
- [case.md](case.md) — https://varti-studio.com/projects/healhub
- [contacts.md](contacts.md) — https://varti-studio.com/contacts
- [home.md](home.md) — https://varti-studio.com/
- [legal.md](legal.md) — https://varti-studio.com/privacy-policy
- [projects.md](projects.md) — https://varti-studio.com/projects
- [service.md](service.md) — https://varti-studio.com/website-design-services
- `data/*.json` — raw measurements

## Reading the values

- Desktop values scale with the viewport width from 1024px up; 1440 is the design frame. Below 661px the mobile layout applies.
- Encode Sans Expanded is shown as the rendered face (800 ExtraBold or 900 Black), not the CSS number: the live theme registers its ExtraBold file as weight "normal".
- The 1024 column still gets the live `max-width: 1024px` tablet rules (for example a 14px / 40px button); from 1025px the fluid desktop sizes apply.
- Fractions such as 15.99px are the live fluid formula; read them as 16px.
- Not captured: pop-ups, open menus, hidden slides and animation timing. Videos and glow images appear only as boxes.
- One page per template (one service, one case study, one article, one legal page).

## Regenerate

```bash
node scripts/measure-live.mjs
node scripts/build-live-reference.mjs
```
