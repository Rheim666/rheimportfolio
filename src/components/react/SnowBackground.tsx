import { useEffect, useRef, useState } from 'react';
import PixelSnow from '../../vendor/reactbits/PixelSnow/PixelSnow';
import { useReducedMotion } from './hooks';
interface Props {
  paused?: boolean;
  color?: string;
  density?: number;
  glow?: number;
  opacity?: number;
  pixelSize?: number;
  speed?: number;
}

export default function SnowBackground({
  paused = false,
  color = '#e5a9bf',
  density = 0.2,
  glow = 0.3,
  opacity = 1,
  pixelSize = 4,
  speed = 0.55
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const host = hostRef.current;
    if (!host || reducedMotion) {
      setVisible(false);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0 });
    observer.observe(host);
    return () => observer.disconnect();
  }, [reducedMotion]);
  if (reducedMotion) return null;
  return <div ref={hostRef} className="snow-live" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>{visible && <PixelSnow color={color} variant="snowflake" density={density} speed={speed} pixelSize={pixelSize} glow={glow} opacity={opacity} dpr={1} paused={paused} data-live="true" />}</div>;
}
