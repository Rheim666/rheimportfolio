import { useEffect, useRef, useState } from 'react';
import CircularGallery from '../../vendor/reactbits/CircularGallery/CircularGallery';
import type { GalleryProps } from './types';
import { reportCards } from './reportCards';
import { useLease, useReducedMotion } from './hooks';

export default function CircleGallery({ items, group }: GalleryProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const reducedMotion = useReducedMotion();
  const leased = useLease(`gallery:${group}`, visible && !reducedMotion);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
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
    if (!leased) {
      section?.removeAttribute('data-live');
      return;
    }
    const rect = host.getBoundingClientRect();
    const cardHeight = Math.min(620, rect.height * 0.72);
    reportCards(host, items.map((item) => ({
      id: item.id,
      w: cardHeight * (item.width / item.height),
      h: cardHeight,
      rot: 0
    })));
  }, [items, leased]);

  if (reducedMotion) return null;
  const galleryItems = items.map((item) => ({
    image: item.src,
    text: item.title,
    alt: item.alt,
    description: item.caption,
    id: item.id
  }));

  return (
    <div ref={hostRef} className="circle-live" data-group={group}>
      {leased && <CircularGallery
        items={galleryItems}
        bend={3}
        scrollSpeed={2.6}
        textColor="#fddddd"
        borderRadius={0.04}
        fontUrl=""
        itemSize={1}
        itemAspect={0.76}
        gap={0.24}
        wave={0.35}
        fadeEdges={0.12}
        shadow={0.35}
        dpr={1.25}
        grayscale={false}
        showTitles={true}
        snap={true}
        openOnClick={false}
        loop={false}
        captureWheel={false}
        intro={false}
        onReady={() => {
          const section = hostRef.current?.closest('section');
          section?.setAttribute('data-live', 'true');
          hostRef.current?.querySelector('canvas')?.setAttribute('data-live', 'true');
        }}
        onItemClick={(item: { id?: string }) => {
          if (item?.id) document.dispatchEvent(new CustomEvent('viewer:open', { detail: { id: item.id, group } }));
        }}
      />}
    </div>
  );
}
