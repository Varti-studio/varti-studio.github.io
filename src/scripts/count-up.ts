/**
 * Count-up for numeric values (owner approved; timing our decision — the live site has none).
 * Used by Home advantages (5+, 100+) and About statistics (10+, 100+, 1M+).
 *
 * Markup: `<span data-counter>100+</span>` (`data-counter="end"` for right-aligned values).
 * The real text stays in the DOM (SEO, screen readers, no-JS) and is only made transparent (`is-counting`); the counting number is drawn
 * by CSS from `data-count` (`[data-counter]` rules in `global.css`) — no extra text node, so
 * headings / list items always read the final value. Counts once, 1.5s ease-out, when the value
 * is fully in view. Off under reduced motion.
 *
 * Values: `N<suffix>` counts 0 → N (`100+`). `NM<suffix>` counts in thousands and ends on the
 * real value: `1M+` → 0K+ … 999K+ → 1M+ (owner).
 */
const DURATION = 1500; // ms (our decision)
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** Returns the frame label for progress `p` (0–1), or null when the value can't be counted. */
function formatter(value: string): ((p: number) => string) | null {
  const match = /^(\d+)(M?)(.*)$/.exec(value);
  if (!match) return null;
  const target = Number(match[1]);
  const [, , million, suffix] = match;

  if (!million) return (p) => `${Math.round(target * p)}${suffix}`;

  const thousands = target * 1000;
  return (p) => {
    const k = Math.floor(thousands * p);
    return k >= thousands ? value : `${k}K${suffix}`;
  };
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const values = document.querySelectorAll<HTMLElement>('[data-counter]');

if (!reduceMotion && 'IntersectionObserver' in window && values.length) {
  const run = (el: HTMLElement, format: (p: number) => string) => {
    let start: number | null = null;
    const tick = (now: number) => {
      start ??= now;
      const t = Math.min((now - start) / DURATION, 1);
      el.dataset.count = format(easeOut(t));
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        el.classList.remove('is-counting');
        delete el.dataset.count;
      }
    };
    requestAnimationFrame(tick);
  };

  const pending = new Map<Element, () => void>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        io.unobserve(entry.target);
        pending.get(entry.target)?.();
        pending.delete(entry.target);
      }
    },
    { threshold: 1 },
  );

  values.forEach((el) => {
    const format = formatter(el.textContent?.trim() ?? '');
    if (!format) return;

    // Shown by CSS (`::after`), never added to the element's text.
    el.dataset.count = format(0);
    el.classList.add('is-counting');

    pending.set(el, () => run(el, format));
    io.observe(el);
  });
}
