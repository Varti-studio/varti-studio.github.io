/**
 * Scroll reveal of single blocks (owner; timing ours): every block fades up once as it comes into
 * view. Tagged here, not in the page components. Used by the case study body (`.case-body`: the
 * children of its wrappers) and by every flow marked `data-reveal-flow` (its direct children):
 * article text, legal text, blog and project grids.
 *
 * - Only blocks still below the screen are hidden, so nothing visible ever blinks. No JS or reduced
 *   motion → everything is simply there.
 * - A block taller than the screen that holds several blocks (a coloured band) keeps its ground and
 *   reveals its children one by one.
 * - Skipped: decorative layers, spacers and the share rail's stop marker (its position is measured).
 * - The classes are removed after the fade, so a block's own transform / transition work again.
 */
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!still && 'IntersectionObserver' in window) {
  const fold = window.innerHeight * 0.75;

  const blocks = (parent: Element): HTMLElement[] =>
    [...parent.children].flatMap((child) => {
      if (!(child instanceof HTMLElement)) return [];
      if (child.matches('[aria-hidden="true"], [data-share-stop], script, style')) return [];
      const { height } = child.getBoundingClientRect();
      if (height < 8) return []; // hidden at this width, or a spacer
      const isBand = height > window.innerHeight && child.children.length > 1 && !child.matches('figure, picture, video, ul, ol');
      return isBand ? blocks(child) : [child];
    });

  const done = (block: HTMLElement) => block.classList.remove('case-reveal', 'is-revealed');

  const seen = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target, boundingClientRect, rootBounds } of entries) {
        // Blocks scrolled past without ever entering (fast scroll, anchor jump) are revealed too.
        const passed = boundingClientRect.bottom <= (rootBounds?.top ?? 0);
        if (!isIntersecting && !passed) continue;
        const block = target as HTMLElement;
        seen.unobserve(block);
        block.classList.add('is-revealed');
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          block.removeEventListener('transitionend', end);
          done(block);
        };
        function end(event: TransitionEvent) {
          if (event.target === block && event.propertyName === 'transform') finish();
        }
        block.addEventListener('transitionend', end);
        window.setTimeout(finish, 1200); // the event never fires if the transition is cut short
      }
    },
    { rootMargin: '0px 0px -25% 0px' },
  );

  const watch = (parent: Element) => {
    for (const block of blocks(parent)) {
      if (block.getBoundingClientRect().top < fold) continue;
      block.classList.add('case-reveal');
      seen.observe(block);
    }
  };

  /* A case body's children are the case wrappers; their children are the blocks. */
  document.querySelectorAll('.case-body').forEach((body) => [...body.children].forEach(watch));
  document.querySelectorAll('[data-reveal-flow]').forEach(watch);
}
