import { describe, expect, it } from 'vitest';
import pink from '../../src/data/flowers/pink-carnation.json';
import bouquet from '../../src/data/flowers/carnation-bouquet.json';
import white from '../../src/data/flowers/white-carnation.json';
import { buildFlowerScene } from '../../src/scripts/flowers/scene';

describe('carnation flower scenes', () => {
  it.each([
    ['pink-carnation', pink],
    ['carnation-bouquet', bouquet],
    ['white-carnation', white]
  ] as const)('builds a complete %s scene', (id, artwork) => {
    const scene = buildFlowerScene(artwork, id);
    expect(scene.cells.length).toBeGreaterThan(0);
    expect(scene.maxTime).toBeGreaterThan(0);
    expect(scene.cells.some(cell => cell.kind === 'stem')).toBe(true);
    expect(scene.cells.some(cell => cell.kind === 'leaf')).toBe(true);
    expect(scene.cells.some(cell => cell.kind === 'petal')).toBe(true);
    expect(scene.cells.every(cell => Number.isFinite(cell.r + cell.g + cell.b))).toBe(true);
    expect(scene.cells.filter(cell => cell.kind === 'leaf').every(cell =>
      cell.anchorX !== undefined
      && cell.anchorY !== undefined
      && Math.hypot((cell.anchorX - cell.x) * 0.6, cell.anchorY - cell.y) <= 7
    )).toBe(true);
  });

  it('uses the white palette for the Black & White flower', () => {
    expect(buildFlowerScene(white, 'white-carnation').palette.rose).toBe(false);
    expect(buildFlowerScene(pink, 'pink-carnation').palette.rose).toBe(true);
  });
});
