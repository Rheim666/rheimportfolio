import { useEffect, useRef } from 'react';
import CircularGallery from '../../vendor/reactbits/CircularGallery/CircularGallery';
import type { GalleryProps } from './types';
import { reportCards } from './reportCards';

export default function CircleGallery({ items, group }: GalleryProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    host.closest('section')?.setAttribute('data-live', 'true');
    const report = () => {
      const canvas = host.querySelector('canvas');
      if (canvas) canvas.setAttribute('data-live', 'true');
      const rect = host.getBoundingClientRect();
      const cardH = Math.min(620, rect.height * 0.72);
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
  const galleryItems = items.map((item) => ({ image: item.src, text: item.title, alt: item.alt, description: item.caption, id: item.id }));
  return (
    <div ref={hostRef} className="circle-live" data-group={group}>
      <CircularGallery
        items={galleryItems}
        bend={3}
        textColor="#fddddd"
        borderRadius={0.04}
        fontUrl=""
        itemSize={1}
        itemAspect={0.4}
        gap={0.32}
        wave={0.35}
        fadeEdges={0.12}
        shadow={0.35}
        grayscale={false}
        showTitles={true}
        snap={true}
        openOnClick={false}
        intro={true}
        onItemClick={(item: { id?: string }) => {
          if (item?.id) document.dispatchEvent(new CustomEvent('viewer:open', { detail: { id: item.id, group } }));
        }}
      />
    </div>
  );
}
