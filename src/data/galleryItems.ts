import { getImage } from 'astro:assets';
import type { Artwork, Category } from './works';

export interface GalleryItem {
  id: string;
  group: Category;
  title: string;
  year: string;
  medium: string;
  description: string;
  alt: string;
  width: number;
  height: number;
  src: string;
  fullSrc: string;
  caption?: string;
}

export const GALLERY_MAX_PX = 1600;
export const FULL_MAX_PX = 2400;

export async function buildGalleryItems(works: Artwork[]): Promise<GalleryItem[]> {
  return Promise.all(works.map(async (work) => {
    const gallerySize = work.image.width >= work.image.height
      ? { width: Math.min(work.image.width, GALLERY_MAX_PX) }
      : { height: Math.min(work.image.height, GALLERY_MAX_PX) };
    const fullSize = work.image.width >= work.image.height
      ? { width: Math.min(work.image.width, FULL_MAX_PX) }
      : { height: Math.min(work.image.height, FULL_MAX_PX) };
    const [gallery, full] = await Promise.all([
      getImage({ src: work.image, format: 'webp', ...gallerySize }),
      getImage({ src: work.image, format: 'webp', ...fullSize })
    ]);
    return {
      id: work.id,
      group: work.category,
      title: work.title,
      year: work.year,
      medium: work.medium,
      description: work.description,
      alt: work.alt,
      width: work.image.width,
      height: work.image.height,
      src: gallery.src,
      fullSrc: `${full.src}#full`,
      caption: work.caption
    };
  }));
}
