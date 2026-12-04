import TextPressure from '../../vendor/reactbits/TextPressure/TextPressure';

interface Props {
  text: string;
  className?: string;
  fontFamily?: string;
  textColor?: string;
  stroke?: boolean;
  strokeColor?: string;
  strokeWidth?: number;
  decorative?: boolean;
  flex?: boolean;
  minFontSize?: number;
  italic?: boolean;
  width?: boolean;
  weight?: boolean;
  scale?: boolean;
}

export default function PressureTitle({
  text,
  className = '',
  fontFamily = 'Roboto Flex',
  textColor = 'var(--blush)',
  stroke = false,
  strokeColor = 'var(--pink)',
  strokeWidth = 3,
  decorative = false,
  flex = true,
  minFontSize = 24,
  italic = true,
  width = true,
  weight = true,
  scale = false
}: Props) {
  return (
    <div className={`pressure-stage ${className}`.trim()} aria-label={decorative ? undefined : text} aria-hidden={decorative || undefined}>
      <TextPressure
        text={text}
        fontFamily={fontFamily}
        textColor={textColor}
        width={width}
        weight={weight}
        italic={italic}
        flex={flex}
        scale={scale}
        idle="none"
        minFontSize={minFontSize}
        stroke={stroke}
        strokeColor={strokeColor}
        strokeWidth={strokeWidth}
      />
    </div>
  );
}
