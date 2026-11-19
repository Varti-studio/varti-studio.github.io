/**
 * Page scroll lock for modal layers (Contact us pop-up, projects filter sheet).
 * `html.is-modal-open` (styles in global.css) hides the page scrollbar and pads its width back,
 * so the layout doesn't shift (not `scrollbar-gutter`: it changes `100vw`, i.e. the fluid scale).
 */
const root = document.documentElement;

export function lockScroll() {
  root.style.setProperty('--scrollbar-w', `${window.innerWidth - root.clientWidth}px`);
  root.classList.add('is-modal-open');
}

export function unlockScroll() {
  root.classList.remove('is-modal-open');
}

export const isScrollLocked = () => root.classList.contains('is-modal-open');
