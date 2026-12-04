import { describe, expect, it } from 'vitest';
import { allWorks, bw, colorized, ratio, selfdev } from '../../src/data/works';

describe('artwork data', () => {
  it('contains the 13 real pieces', () => {
    expect(colorized).toHaveLength(5);
    expect(bw).toHaveLength(5);
    expect(selfdev).toHaveLength(3);
    expect(allWorks).toHaveLength(13);
  });
  it('preserves intrinsic ratios and required copy', () => {
    expect(new Set(allWorks.map((work) => work.id)).size).toBe(13);
    for (const work of allWorks) {
      expect(work.alt.length).toBeGreaterThan(0);
      expect(work.description).not.toMatch(/draft|coming soon/i);
    }
    expect(ratio(selfdev[0])).toBeCloseTo(0.75, 2);
    expect(ratio(selfdev[1])).toBeCloseTo(0.667, 2);
    expect(ratio(selfdev[2])).toBeCloseTo(0.4, 2);
  });
});
