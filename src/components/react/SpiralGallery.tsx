import { useEffect, useRef, useState } from 'react';
import InfiniteSpiral from '../../vendor/reactbits/InfiniteSpiral/InfiniteSpiral';
import type { GalleryProps } from './types';
import { reportCards } from './reportCards';
import { useReducedMotion } from './hooks';

export default function SpiralGallery({ items, group }: GalleryProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [mobile, setMobile] = useState(false);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const media = window.matchMedia('(max-width: 700px)');
    const updateMobile = () => setMobile(media.matches);
    updateMobile();
    media.addEventListener('change', updateMobile);
    if (reducedMotion) {
      return () => media.removeEventListener('change', updateMobile);
    }
    const observer = new IntersectionObserver(([entry]) => setNearViewport(entry.isIntersecting), {
      rootMargin: '900px 0px',
      threshold: 0
    });
    observer.observe(host);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', updateMobile);
    };
  }, [reducedMotion]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !nearViewport || reducedMotion) return;
    const section = host.closest('section');
    section?.setAttribute('data-live', 'true');
    const frame = requestAnimationFrame(() => {
      const cards = items.map((item) => {
        const scale = Math.min(320 / item.width, 430 / item.height);
        return { id: item.id, w: item.width * scale, h: item.height * scale, rot: 0 };
      });
      if (cards.length) reportCards(host, cards);
    });
    return () => {
      cancelAnimationFrame(frame);
      section?.removeAttribute('data-live');
    };
  }, [items, nearViewport, reducedMotion]);

  if (reducedMotion) return null;
  const spiralItems = items.map((item) => ({ id: item.id, src: item.src, alt: item.alt, label: item.title }));
  return (
    <div ref={hostRef} className="spiral-live" data-group={group}>
      {nearViewport && <InfiniteSpiral
          sizeMultiplier={mobile ? 1.65 : 1.1}
          items={spiralItems}
          speed={0.22}
          direction="up"
          animationMode="scroll"
          radius={mobile ? 240 : 230}
          cardWidth={mobile ? 260 : 320}
          cardHeight={mobile ? 350 : 430}
          verticalSpacing={mobile ? 110 : 88}
          cardsPerTurn={7}
          cardRadius={12}
          edgeFade={0.3}
          edgeBlur={mobile ? 12 : 9}
          imageFit="cover"
          onItemClick={(item: { id?: string }) => {
            if (!item.id) return;
            document.dispatchEvent(new CustomEvent('viewer:open', { detail: { id: item.id, group } }));
          }}
        />}
    </div>
  );
}
