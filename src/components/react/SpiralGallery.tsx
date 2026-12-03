import { useEffect, useRef, useState } from 'react';
import InfiniteSpiral from '../../vendor/reactbits/InfiniteSpiral/InfiniteSpiral';
import type { GalleryProps } from './types';
import { reportCards } from './reportCards';

export default function SpiralGallery({ items, group }: GalleryProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(host);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    host.closest('section')?.setAttribute('data-live', 'true');
    const timeout = window.setTimeout(() => {
      const cards = items.map((item) => {
        const scale = Math.min(210 / item.width, 280 / item.height);
        return { id: item.id, w: item.width * scale, h: item.height * scale, rot: 0 };
      });
      if (cards.length) reportCards(host, cards);
      host.querySelectorAll('canvas').forEach((canvas) => canvas.setAttribute('data-live', 'true'));
    }, 500);
    return () => window.clearTimeout(timeout);
  }, [visible, items]);

  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const spiralItems = items.map((item) => ({ id: item.id, src: item.src, alt: item.alt, label: item.title }));
  return (
    <div ref={hostRef} className="spiral-live" data-group={group}>
      <InfiniteSpiral
        items={spiralItems}
        speed={0.22}
        direction="up"
        animationMode="auto"
        radius={150}
        cardWidth={210}
        cardHeight={280}
        verticalSpacing={72}
        cardsPerTurn={5}
        cardRadius={12}
        edgeFade={0.45}
        edgeBlur={2}
        imageFit="contain"
        onItemClick={(item: { id?: string }) => {
          if (!item.id) return;
          document.dispatchEvent(new CustomEvent('viewer:open', { detail: { id: item.id, group } }));
        }}
      />
    </div>
  );
}
