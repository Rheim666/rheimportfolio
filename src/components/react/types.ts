import type { GalleryItem, Category } from '../../data/galleryItems';
export interface GalleryProps { items: GalleryItem[]; group: Category }
export interface CardReport { id: string; w: number; h: number; rot: number }
