import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';
import { prefersReducedMotion } from './env';

export function initSmoothScroll() {
  if (prefersReducedMotion()) return { destroy() {}, scrollTo(_target: string | number) {} };
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  const smoothScroll = {
    destroy() { lenis.destroy(); },
    scrollTo(target: string | number) {
      lenis.scrollTo(target);
    }
  };
  (window as any).__smoothScroll = smoothScroll;
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href) return;
      event.preventDefault();
      lenis.scrollTo(href);
    });
  });
  return smoothScroll;
}
