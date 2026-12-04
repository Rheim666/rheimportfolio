import { prefersReducedMotion } from './env';

export function initHeroAboutParallax(): void {
  if (prefersReducedMotion()) return;

  const hero = document.querySelector<HTMLElement>('#home');
  if (!hero) return;

  let frame = 0;

  const update = (): void => {
    frame = 0;
    const progress = Math.min(1, Math.max(0, window.scrollY / hero.offsetHeight));
    const root = document.documentElement;
    root.style.setProperty('--hero-exit-y', `${-42 * progress}px`);
    root.style.setProperty('--hero-exit-opacity', `${1 - progress * 0.38}`);
    root.style.setProperty('--about-enter-y', `${40 * (1 - progress)}px`);
    root.style.setProperty('--about-enter-opacity', `${0.7 + progress * 0.3}`);
    root.style.setProperty('--about-enter-scale', `${0.975 + progress * 0.025}`);
  };

  const scheduleUpdate = (): void => {
    if (frame) return;
    frame = window.requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
}
