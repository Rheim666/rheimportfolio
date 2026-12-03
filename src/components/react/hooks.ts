import { useEffect, useState, type RefObject } from 'react';
export function useVisibility(ref: RefObject<HTMLElement | null>, opts: { enter?: number; leave?: number } = {}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const enter = opts.enter ?? 0.3;
    const leave = opts.leave ?? 0.15;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= (entry.isIntersecting ? enter : leave)), { threshold: [leave, enter, 1] });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, opts.enter, opts.leave]);
  return visible;
}
