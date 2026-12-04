import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react';
import { requestCanvas } from '../../scripts/canvasBudget';

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

function subscribeToReducedMotion(onChange: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function getReducedMotionSnapshot() {
  return window.matchMedia(reducedMotionQuery).matches;
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeToReducedMotion, getReducedMotionSnapshot, () => false);
}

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

export function useLease(id: string, wanted: boolean): boolean {
  const [leased, setLeased] = useState(false);
  useEffect(() => {
    if (!wanted) {
      setLeased(false);
      return;
    }
    let cancelled = false;
    let release: (() => void) | undefined;
    const controller = new AbortController();
    void requestCanvas(id, controller.signal).then((lease) => {
      if (!lease) return;
      if (cancelled) {
        lease.release();
        return;
      }
      release = lease.release;
      setLeased(true);
    });
    return () => {
      cancelled = true;
      controller.abort();
      release?.();
      setLeased(false);
    };
  }, [id, wanted]);
  return leased;
}
