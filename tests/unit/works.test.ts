import { describe, expect, it } from 'vitest';
import { allWorks, bw, colorized, ratio, selfdev } from '../../src/data/works';

describe('artwork data', () => {
  it('contains the 11 real pieces', () => {
    expect(colorized).toHaveLength(5);
    expect(bw).toHaveLength(3);
    expect(selfdev).toHaveLength(3);
    expect(allWorks).toHaveLength(11);
  });
  it('preserves intrinsic ratios and required copy', () => {
    expect(new Set(allWorks.map((work) => work.id)).size).toBe(11);
    for (const work of allWorks) { expect(work.alt.length).toBeGreaterThan(0); expect(work.description.length).toBeGreaterThan(0); }
    expect(ratio(selfdev[0])).toBeCloseTo(0.75, 2);
    expect(ratio(selfdev[1])).toBeCloseTo(0.667, 2);
    expect(ratio(selfdev[2])).toBeCloseTo(0.4, 2);
  });
});
