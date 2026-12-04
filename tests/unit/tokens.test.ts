import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';

describe('palette tokens', () => {
  it('contains the approved palette', () => {
    const css = readFileSync('src/styles/tokens.css', 'utf8');
    expect(css).toContain('#241a22');
    expect(css).toContain('#372d36');
    expect(css).toContain('#e5a9bf');
    expect(css).toContain('#fddddd');
    expect(css).toContain("--font-display: 'Alex Brush'");
  });
});
