import type { ImageDefinition } from '../models/component.model';

import { resolveLocalizedImage, resolveLocalizedValue } from './localized-value';

const policy = { languages: ['en', 'fr', 'de'], defaultLanguage: 'fr' };

describe('shared localized value resolution', () => {
  it('preserves shared literal strings, punctuation, whitespace and backslashes', () => {
    for (const value of ['  Earth. ', '', '{{ literal text }}', String.raw`A\B`]) {
      expect(resolveLocalizedValue(value, 'de', policy)).toEqual({ value, language: undefined, fallback: false });
    }
  });
  it('selects any configured language', () => {
    expect(resolveLocalizedValue({ en: 'Earth', fr: 'Terre', de: 'Erde' }, 'de', policy)).toEqual({
      value: 'Erde',
      language: 'de',
      fallback: false,
    });
  });
  it('uses the configured default, then configured order, and reports the actual language', () => {
    expect(resolveLocalizedValue({ en: 'Earth', fr: 'Terre' }, 'de', policy)).toEqual({
      value: 'Terre',
      language: 'fr',
      fallback: true,
    });
    expect(resolveLocalizedValue({ en: 'Earth' }, 'de', policy).language).toBe('en');
  });
  it('does not use unconfigured translations or prototype properties', () => {
    expect(resolveLocalizedValue({ es: 'Tierra' }, 'de', policy).value).toBeUndefined();
    expect(resolveLocalizedValue(Object.create({ fr: 'Inherited' }), 'fr', policy).value).toBeUndefined();
  });
  it('preserves an explicitly empty translated fragment', () => {
    expect(resolveLocalizedValue({ en: 'optional', fr: '' }, 'fr', policy).value).toBe('');
  });
});

describe('coherent image variants', () => {
  const image: ImageDefinition = {
    type: 'image',
    src: { en: 'images/en.svg', fr: 'images/fr.svg' },
    fullSrc: { en: 'images/en-full.svg', fr: 'images/fr-full.svg' },
    alt: { en: 'English map', fr: 'Carte française' },
    caption: { en: 'Map', fr: 'Carte' },
  };
  it('resolves shared images with translated alternative text', () => {
    expect(
      resolveLocalizedImage(
        { type: 'image', src: 'images/earth.svg', alt: { en: 'Earth', fr: 'Terre' } },
        'fr',
        policy,
      ),
    ).toMatchObject({ src: 'images/earth.svg', alt: { value: 'Terre', language: 'fr' } });
  });
  it('selects corresponding thumbnail, full image and descriptions', () => {
    expect(resolveLocalizedImage(image, 'fr', policy)).toMatchObject({
      src: 'images/fr.svg',
      fullSrc: 'images/fr-full.svg',
      alt: { value: 'Carte française' },
      caption: { value: 'Carte' },
      language: 'fr',
    });
  });
  it('falls back as a bundle, never opening an English full image from a French preview', () => {
    expect(resolveLocalizedImage({ ...image, fullSrc: { en: 'images/en-full.svg' } }, 'fr', policy)).toMatchObject({
      src: 'images/en.svg',
      fullSrc: 'images/en-full.svg',
      alt: { value: 'English map', language: 'en' },
      language: 'en',
    });
  });
  it('does not pair an asset with alternative text from a different variant', () => {
    expect(resolveLocalizedImage({ ...image, alt: { en: 'English map' } }, 'fr', policy)).toMatchObject({
      src: 'images/en.svg',
      alt: { language: 'en' },
    });
  });
  it('omits incompatible optional descriptions instead of mixing variants', () => {
    expect(
      resolveLocalizedImage({ ...image, caption: { en: 'English caption' } }, 'fr', policy).caption.value,
    ).toBeUndefined();
  });
  it('returns no image when no compatible variant exists', () => {
    expect(
      resolveLocalizedImage({ ...image, fullSrc: { de: 'images/de-full.svg' } }, 'fr', policy).src,
    ).toBeUndefined();
  });
  it('keeps decorative alternatives empty', () => {
    expect(
      resolveLocalizedImage({ type: 'image', src: image.src, decorative: true, alt: '' }, 'fr', policy).alt.value,
    ).toBe('');
  });
});
