export default function PressureTitle({ text }: { text: string }) {
  return <p className="pressure-fallback" aria-label={text}>{text}</p>;
}
