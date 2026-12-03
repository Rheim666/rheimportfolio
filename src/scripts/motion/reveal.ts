import { gsap, ScrollTrigger } from './gsap';
import { prefersReducedMotion } from './env';

export function initReveals(root: ParentNode = document): void {
  if (prefersReducedMotion()) {
    root.querySelectorAll('[data-reveal]').forEach((element) => element.classList.add('is-visible'));
    return;
  }
  root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => {
    gsap.set(element, { y: element.dataset.reveal === 'rise' ? 24 : 0, opacity: 0 });
    ScrollTrigger.create({
      trigger: element,
      start: 'top 88%',
      once: true,
      onEnter: () => {
        gsap.to(element, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', onStart: () => element.classList.add('is-visible') });
      }
    });
  });
}
