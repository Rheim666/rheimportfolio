import TechText from '../../vendor/reactbits/TechText/TechText';

export default function TechTitle({
  text,
  as = 'h2',
  id
}: {
  text: string;
  as?: 'h1' | 'h2';
  id?: string;
}) {
  const Tag = as;
  return (
    <div className="section-title-wrap">
      <Tag id={id} className="sr-only">{text}</Tag>
      <TechText
        text={text}
        fontFamily="Alex Brush"
        fontWeight={400}
        fontSize={132}
        letterSpacing={-0.07}
        color="currentColor"
        accentColor="#e5a9bf"
        reach={210}
        labels={false}
        selection={false}
        specks={12}
        sweep={false}
        className="section-title-tech"
      />
      <span className="section-title-fallback" aria-hidden="true">{text}</span>
    </div>
  );
}
