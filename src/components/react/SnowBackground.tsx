import PixelSnow from '../../vendor/reactbits/PixelSnow/PixelSnow';
export default function SnowBackground({ paused = false }: { paused?: boolean }) {
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  return <div className="snow-live" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}><PixelSnow color="#e5a9bf" variant="snowflake" density={0.38} speed={0.7} pixelSize={3} paused={paused} data-live="true" /></div>;
}
