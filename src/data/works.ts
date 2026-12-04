import type { ImageMetadata } from 'astro';
import ame from '../assets/colorized/1530 x 2048 - ame.png';
import ema from '../assets/colorized/1530 x 2048 - ema.jpg';
import kangel from '../assets/colorized/1530 x 2048 - kangel.png';
import xea from '../assets/colorized/1536 x 2048 - わかっちゃいね (xea).png';
import akane from '../assets/colorized/2048 x 1530 - akane.jpg';
import makoto from '../assets/bnw/2000 x 1500 - makoto.png';
import deadAngel from '../assets/bnw/1200 x 1200 - 死んだ天使.png';
import datePiece from '../assets/bnw/1200 x 1700 - 070226.png';
import firstLook from '../assets/bnw/2048 x 2048 - first look.png';
import akaneGuitar from "../assets/bnw/1530 x 2048 - akane with toui's guitar.png";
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
  { id: 'ame', category: 'colorized', title: 'Ame', year: '2026', medium: 'Digital artwork', alt: 'Ame character illustration', description: '', image: ame },
  { id: 'ema', category: 'colorized', title: 'EMA', year: '2026', medium: 'Digital artwork', alt: 'EMA character illustration', description: '', image: ema },
  { id: 'kangel', category: 'colorized', title: 'Kangel', year: '2026', medium: 'Digital artwork', alt: 'Kangel character illustration', description: '', image: kangel },
  { id: 'xea', category: 'colorized', title: 'わかっちゃいね', year: '2026', medium: 'Digital artwork', alt: 'Character illustration titled わかっちゃいね', description: '', image: xea },
  { id: 'akane', category: 'colorized', title: 'Akane', year: '2026', medium: 'Digital artwork', alt: 'Akane character illustration', description: '', image: akane }
];

export const bw: Artwork[] = [
  { id: 'makoto', category: 'bw', title: 'Makoto', year: '2026', medium: 'Digital artwork', alt: 'Makoto monochrome illustration', description: '', image: makoto },
  { id: '070226', category: 'bw', title: '070226', year: '2026', medium: 'Digital artwork', alt: 'Monochrome character illustration titled 070226', description: '', image: datePiece },
  { id: 'dead-angel', category: 'bw', title: '死んだ天使', year: '2026', medium: 'Digital artwork', alt: 'Monochrome illustration titled 死んだ天使', description: '', image: deadAngel },
  { id: 'first-look', category: 'bw', title: 'First Look', year: '2026', medium: 'Digital artwork', alt: 'Monochrome illustration titled First Look', description: '', image: firstLook },
  { id: 'akane-with-touis-guitar', category: 'bw', title: "Akane with Toui's Guitar", year: '2026', medium: 'Digital artwork', alt: "Monochrome illustration of Akane with Toui's guitar", description: '', image: akaneGuitar }
];

export const selfdev: Artwork[] = [
  { id: 'introduction-poster', category: 'selfdev', title: 'Introduction Poster', year: '2026', medium: 'Poster design', alt: 'Artist introduction poster', description: '', image: introductionPoster },
  { id: 'business-card', category: 'selfdev', title: 'Business Card', year: '2026', medium: 'Identity design', alt: 'Artist business card design', description: '', image: businessCard },
  { id: 'conflict-management-poster', category: 'selfdev', title: 'Conflict Management Poster', year: '2026', medium: 'Poster design', alt: 'Conflict management poster design', description: '', image: conflictPoster }
];

export const allWorks = [...colorized, ...bw, ...selfdev];
export function ratio(a: Artwork): number { return a.image.width / a.image.height; }
