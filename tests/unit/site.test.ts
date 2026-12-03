import { describe, expect, it } from 'vitest';
import { navLinks, site } from '../../src/data/site';

describe('site content', () => {
  it('contains the exact name and placeholder-safe structures', () => {
    expect(site.name).toBe('Rhazzel Akemie L. Dueñas');
    expect(site.bio).toHaveLength(2);
    expect(site.contact.email).toMatch(/^[^@\s]+@[^@\s]+$/);
    expect(site.contact.phone).toMatch(/^\+?[\d\s-]+$/);
    expect(site.contact.profiles.some((profile) => profile.label === 'LinkedIn')).toBe(true);
  });
  it('uses existing section targets', () => {
    const targets = new Set(['#home', '#about', '#colorized', '#bw', '#selfdev', '#contact']);
    navLinks.forEach((link) => expect(targets.has(link.href)).toBe(true));
  });
});
