import type { ImageMetadata } from 'astro';
import ame from '../assets/colorized/1530 x 2048 - ame.png';
import ema from '../assets/colorized/1530 x 2048 - ema.jpg';
import kangel from '../assets/colorized/1530 x 2048 - kangel.png';
import xea from '../assets/colorized/1536 x 2048 - わかっちゃいね (xea).png';
import akane from '../assets/colorized/2048 x 1530 - akane.jpg';
import makoto from '../assets/bnw/2000 x 1500 - makoto.png';
import deadAngel from '../assets/bnw/1200 x 1200 - 死んだ天使.png';
import datePiece from '../assets/bnw/1200 x 1700 - 070226.png';
import introductionPoster from '../assets/selfdev/1536 x 2048 - introductionposter.png';
import businessCard from '../assets/selfdev/1334 x 2000 - businesscard.png';
import conflictPoster from '../assets/selfdev/800 x 2000 - conflictmanagement.png';

export type Category = 'colorized' | 'bw' | 'selfdev';
export interface Artwork {
  id: string;
  category: Category;
  title: string;
  year: string;
  medium: string;
  alt: string;
  description: string;
  caption?: string;
  image: ImageMetadata;
}

export const colorized: Artwork[] = [
  { id: 'ame', category: 'colorized', title: 'Ame', year: '2026', medium: 'Digital artwork', alt: 'DRAFT — Ame artwork', description: 'DRAFT — Description coming soon.', image: ame },
  { id: 'ema', category: 'colorized', title: 'EMA', year: '2026', medium: 'Digital artwork', alt: 'DRAFT — EMA artwork', description: 'DRAFT — Description coming soon.', image: ema },
  { id: 'kangel', category: 'colorized', title: 'Kangel', year: '2026', medium: 'Digital artwork', alt: 'DRAFT — Kangel artwork', description: 'DRAFT — Description coming soon.', image: kangel },
  { id: 'xea', category: 'colorized', title: 'わかっちゃいね', year: '2026', medium: 'Digital artwork', alt: 'DRAFT — わかっちゃいね artwork', description: 'DRAFT — Description coming soon.', image: xea },
  { id: 'akane', category: 'colorized', title: 'Akane', year: '2026', medium: 'Digital artwork', alt: 'DRAFT — Akane artwork', description: 'DRAFT — Description coming soon.', image: akane }
];

export const bw: Artwork[] = [
  { id: 'makoto', category: 'bw', title: 'Makoto', year: '2026', medium: 'Digital artwork', alt: 'DRAFT — Makoto artwork', description: 'DRAFT — Description coming soon.', image: makoto },
  { id: '070226', category: 'bw', title: '070226', year: '2026', medium: 'Digital artwork', alt: 'DRAFT — 070226 artwork', description: 'DRAFT — Description coming soon.', image: datePiece },
  { id: 'dead-angel', category: 'bw', title: '死んだ天使', year: '2026', medium: 'Digital artwork', alt: 'DRAFT — 死んだ天使 artwork', description: 'DRAFT — Description coming soon.', image: deadAngel }
];

export const selfdev: Artwork[] = [
  { id: 'introduction-poster', category: 'selfdev', title: 'Introduction Poster', year: '2026', medium: 'Poster design', alt: 'DRAFT — Introduction poster', description: 'DRAFT — Description coming soon.', caption: 'DRAFT — Introduction poster caption.', image: introductionPoster },
  { id: 'business-card', category: 'selfdev', title: 'Business Card', year: '2026', medium: 'Identity design', alt: 'DRAFT — Business card', description: 'DRAFT — Description coming soon.', caption: 'DRAFT — Business card caption.', image: businessCard },
  { id: 'conflict-management-poster', category: 'selfdev', title: 'Conflict Management Poster', year: '2026', medium: 'Poster design', alt: 'DRAFT — Conflict management poster', description: 'DRAFT — Description coming soon.', caption: 'DRAFT — Conflict management poster caption.', image: conflictPoster }
];

export const allWorks = [...colorized, ...bw, ...selfdev];
export function ratio(a: Artwork): number { return a.image.width / a.image.height; }
