import { useEffect, useState } from 'react';
import PillNav from '../../vendor/reactbits/PillNav/PillNav';

export default function PillNavBar({ links }: { links: { label: string; href: string }[] }) {
  const [active, setActive] = useState(links[0].href);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  useEffect(() => {
    const update = () => {
      const sections = ['home', 'about', 'colorized', 'bw', 'selfdev', 'contact'];
      let current = 'home';
      for (const id of sections) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= innerHeight * 0.45) current = id; }
      const mapped = current === 'bw' ? '#colorized' : current === 'colorized' ? '#colorized' : `#${current}`;
      setActive(mapped);
      setTheme(current === 'bw' ? 'light' : 'dark');
    };
    update();
    addEventListener('scroll', update, { passive: true });
    return () => removeEventListener('scroll', update);
  }, []);
  const items = links.map((link) => ({ label: link.label, href: link.href }));
  return <PillNav items={items} activeHref={active} theme={theme} layout="split" size="sm" surface="glass" itemStyle="pill" hoverEffect="fill" indicator="dot" collapse="auto" onItemClick={(item: { href: string }) => {
    const smooth = (window as any).__smoothScroll;
    if (smooth) smooth.scrollTo(item.href); else document.querySelector(item.href)?.scrollIntoView();
  }} />;
}
