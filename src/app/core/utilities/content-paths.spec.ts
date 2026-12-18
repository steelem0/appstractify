import { contentImagePath, externalUrl, isSectionSlug, sectionFile, sectionPath, titleFromSlug } from './content-paths';

describe('content paths', () => {
  it('resolves nested slugs to canonical paths and filenames', () => {
    expect(sectionPath('exploration', '/solar-system/mars')).toBe('/solar-system/mars/exploration');
    expect(sectionFile('/solar-system/mars')).toBe('assets/content/sections/solar-system/mars.json');
    expect(titleFromSlug('solar-system')).toBe('Solar System');
  });

  it.each(['../home', '..', '/home', 'home.json', 'Home', 'a//b', 'a%2fb', 'a\\b', 'a?x', ''])(
    'rejects unsafe slug %s',
    (slug) => {
      expect(isSectionSlug(slug)).toBe(false);
      expect(() => sectionPath(slug)).toThrow();
    },
  );

  it('rejects directory traversal in parent paths and local assets', () => {
    expect(() => sectionPath('home', '/../secret')).toThrow();
    expect(() => sectionFile('/home/../secret')).toThrow();
    expect(contentImagePath('images/../secret.svg')).toBeUndefined();
    expect(contentImagePath('https://example.org/image.png')).toBeUndefined();
    expect(contentImagePath('images/mars.svg')).toBe('assets/content/images/mars.svg');
  });

  it.each([
    'javascript:alert(1)',
    'data:text/html,test',
    'file:///etc/passwd',
    '//example.org',
    '/home',
    'https://user:pass@example.org',
    'https://example.org/\n',
    ' https://example.org',
    'https:\\example.org',
  ])('rejects unsafe external URL %s', (target) => {
    expect(externalUrl(target)).toBeUndefined();
  });

  it('accepts absolute HTTP and HTTPS destinations', () => {
    expect(externalUrl('https://example.org/path?q=1#part')).toBe('https://example.org/path?q=1#part');
    expect(externalUrl('http://example.org')).toBe('http://example.org/');
  });
});
