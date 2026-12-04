import { useEffect, useRef } from 'react';
import type { FlowerHandle } from '../../scripts/flowers/mount';
import type { FlowerArtwork, FlowerId } from '../../scripts/flowers/types';

const loadArtwork = (flower: FlowerId): Promise<{ default: FlowerArtwork }> => {
  switch (flower) {
    case 'pink-carnation': return import('../../data/flowers/pink-carnation.json');
    case 'carnation-bouquet': return import('../../data/flowers/carnation-bouquet.json');
    case 'white-carnation': return import('../../data/flowers/white-carnation.json');
  }
};

export default function FlowerAccent({ flower }: { flower: FlowerId }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<FlowerHandle | null>(null);
  const visibleRef = useRef(false);
  const loadingRef = useRef(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const controller = new AbortController();
    const observer = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
      if (handleRef.current) {
        handleRef.current.setVisible(entry.isIntersecting);
        return;
      }
      if (!entry.isIntersecting || loadingRef.current) return;

      loadingRef.current = true;
      void Promise.all([loadArtwork(flower), import('../../scripts/flowers/mount')])
        .then(async ([artwork, renderer]) => {
          if (!host.isConnected || controller.signal.aborted) return;
          const handle = await renderer.mountFlower(host, artwork.default, flower, controller.signal);
          if (!handle) return;
          handleRef.current = handle;
          if (visibleRef.current) handle.setVisible(true);
          else handle.setVisible(false);
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          console.error(`Unable to load the ${flower} flower animation.`, error);
          host.dataset.flowerError = 'true';
        })
        .finally(() => {
          loadingRef.current = false;
        });
    }, { threshold: 0.08 });
    observer.observe(host);
    return () => {
      controller.abort();
      observer.disconnect();
      handleRef.current?.destroy();
      handleRef.current = null;
    };
  }, [flower]);

  return <div ref={hostRef} className="flower-accent" data-flower={flower} aria-hidden="true" />;
}
