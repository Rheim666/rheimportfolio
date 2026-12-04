import { useEffect, useRef, useState } from 'react';
import FlexCarousel from '../../vendor/reactbits/FlexCarousel/FlexCarousel';
import type { GalleryProps } from './types';
import { reportCards } from './reportCards';
import { useLease, useReducedMotion } from './hooks';

export default function FlexRow({ items, group }: GalleryProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [hasMountedCarousel, setHasMountedCarousel] = useState(false);
  const reducedMotion = useReducedMotion();
  const leased = useLease(`gallery:${group}`, nearViewport);
  useEffect(() => {
    if (leased) setHasMountedCarousel(true);
  }, [leased]);

  useEffect(() => {
    if (!hasMountedCarousel) return;
    const carousel = hostRef.current?.querySelector('.flex-carousel');
    const section = hostRef.current?.closest('section');
    if (!carousel || !section) return;

    const syncReady = () => {
      if (carousel.dataset.ready === 'true') section.setAttribute('data-ready', 'true');
    };
    const observer = new MutationObserver(syncReady);
    observer.observe(carousel, { attributeFilter: ['data-ready'] });
    syncReady();
    return () => observer.disconnect();
  }, [hasMountedCarousel]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const observer = new IntersectionObserver(([entry]) => setNearViewport(entry.isIntersecting), {
      rootMargin: '120px 0px',
      threshold: 0
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const section = host.closest('section');
    const carouselReady = host.querySelector('.flex-carousel')?.dataset.ready === 'true';
    if (!leased) {
      section?.removeAttribute('data-live');
      if (!carouselReady) section?.removeAttribute('data-ready');
      return;
    }
    const frame = requestAnimationFrame(() => {
      const canvas = host.querySelector('canvas');
      if (!canvas) return;
      canvas.setAttribute('data-live', 'true');
      section?.setAttribute('data-live', 'true');
      if (host.querySelector('.flex-carousel')?.dataset.ready === 'true') {
        section?.setAttribute('data-ready', 'true');
      } else {
        section?.removeAttribute('data-ready');
      }
      const rect = host.getBoundingClientRect();
      const cardH = Math.min(520, rect.height * 0.68);
      reportCards(host, items.map((item) => {
        const ratio = item.width / item.height;
        return { id: item.id, w: cardH * ratio, h: cardH, rot: 0 };
      }));
    });
    return () => {
      cancelAnimationFrame(frame);
      section?.removeAttribute('data-live');
      if (host.querySelector('.flex-carousel')?.dataset.ready !== 'true') {
        section?.removeAttribute('data-ready');
      }
    };
  }, [items, leased, hasMountedCarousel, reducedMotion]);

  const carouselItems = items.map((item) => ({ src: item.src, alt: item.alt, title: item.title, subtitle: item.medium, id: item.id }));
  return (
    <div ref={hostRef} className="flex-live" data-group={group}>
      {hasMountedCarousel && <FlexCarousel
        enabled={leased}
        items={carouselItems}
        preset="ribbon"
        intro={reducedMotion ? 'none' : 'fade'}
        cardHeight={0.68}
        gap={28}
        radius={10}
        fit="natural"
        bend={0.22}
        reach={0.25}
        liquid={0}
        followCursor={false}
        captureWheel={false}
        squeeze={0.12}
        autoplay={false}
        captions={true}
        onIntroStart={() => {
          const section = hostRef.current?.closest('section');
          section?.setAttribute('data-live', 'true');
          if (hostRef.current?.querySelector('.flex-carousel')?.dataset.ready === 'true') {
            section?.setAttribute('data-ready', 'true');
          }
        }}
        onSelect={(item: { id?: string }) => {
          if (item?.id) document.dispatchEvent(new CustomEvent('viewer:open', { detail: { id: item.id, group } }));
        }}
      />}
    </div>
  );
}
