import { useEffect, useRef } from 'react';
import FlexCarousel from '../../vendor/reactbits/FlexCarousel/FlexCarousel';
import type { GalleryProps } from './types';
import { reportCards } from './reportCards';

export default function FlexRow({ items, group }: GalleryProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    host.closest('section')?.setAttribute('data-live', 'true');
    const report = () => {
      const canvas = host.querySelector('canvas');
      if (!canvas) return;
      canvas.setAttribute('data-live', 'true');
      const rect = host.getBoundingClientRect();
      const cardH = Math.min(520, rect.height * 0.68);
      reportCards(host, items.map((item) => {
        const ratio = item.width / item.height;
        return { id: item.id, w: cardH * ratio, h: cardH, rot: 0 };
      }));
    };
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && report(), { threshold: 0.2 });
    observer.observe(host);
    const timeout = window.setTimeout(report, 700);
    return () => { observer.disconnect(); window.clearTimeout(timeout); };
  }, [items]);

  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const carouselItems = items.map((item) => ({ src: item.src, alt: item.alt, title: item.title, subtitle: item.medium, id: item.id }));
  return (
    <div ref={hostRef} className="flex-live" data-group={group}>
      <FlexCarousel
        items={carouselItems}
        preset="ribbon"
        intro="fade"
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
        onSelect={(item: { id?: string }) => {
          if (item?.id) document.dispatchEvent(new CustomEvent('viewer:open', { detail: { id: item.id, group } }));
        }}
      />
    </div>
  );
}
