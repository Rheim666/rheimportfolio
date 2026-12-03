import TechText from '../../vendor/reactbits/TechText/TechText';
export default function TechTitle({ text, as = 'h2', id }: { text: string; as?: 'h1' | 'h2'; id?: string }) {
  const Tag = as;
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return <Tag id={id}>{text}</Tag>;
  return <><Tag id={id} className="sr-only">{text}</Tag><TechText text={text} fontSize={80} /></>;
}
