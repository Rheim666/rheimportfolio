import { describe, expect, it } from 'vitest';
import { site } from '../../src/data/site';

describe('site content', () => {
  it('contains the artist name, final About biography, and contact details', () => {
    expect(site.name).toBe('Rhazzel Akemie L. Dueñas');
    expect(site.bio).toBe('hello everynyan. I’m Rhazzel, also known as “Rheim” online, and I’m a digital artist who mainly focuses on character design and fan art. With six years of experience and practice, I’ve developed my skills in creating characters and bringing ideas to life through art. I prefer working independently and at my own pace, but I’m also open to collaborating with others because I enjoy learning from new experiences and different perspectives. I believe in taking things slowly but surely because even if my progress is slow, I know that every step I take brings me closer to where I want to be in life.');
    expect(site.bio).not.toContain('DRAFT');
    expect(site.contact.email).toBe('rhazzelakemieduenas@gmail.com');
    expect(site.contact.profiles).toEqual([
      { label: 'Instagram', value: '0.045rh', url: 'https://www.instagram.com/0.045rh/', icon: 'instagram' },
      { label: 'Facebook', value: 'Rhazzel Duenas', url: 'https://www.facebook.com/rheimy.104', icon: 'facebook' },
      { label: 'Discord', value: 'rh.45', icon: 'discord' }
    ]);
  });
});
