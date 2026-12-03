import { describe, expect, it } from 'vitest';
import { allWorks } from '../../src/data/works';
import { buildGalleryItems } from '../../src/data/galleryItems';

describe('gallery items', () => {
  it('builds 11 items with matching intrinsic dimensions', async () => {
    const items = await buildGalleryItems(allWorks);
    expect(items).toHaveLength(11);
    items.forEach((item, index) => {
      expect(item.width).toBe(allWorks[index].image.width);
      expect(item.height).toBe(allWorks[index].image.height);
      expect(item.src).not.toBe(item.fullSrc);
    });
  });
});
