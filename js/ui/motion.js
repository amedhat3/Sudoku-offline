// Plays a short named animation. Does nothing when Reduce Motion is on in iOS.
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

export const canMove = () => !calm.matches;

export function play(el, id, frames, options) {
  if (!el || !canMove()) return undefined;
  for (const old of el.getAnimations()) if (old.id === id) old.cancel(); // fast play never piles up
  return el.animate(frames, { id, easing: 'ease-out', ...options });
}
