import { inspectLocalizedContent } from './localized-content';

const policy = { languages: ['en', 'fr'], defaultLanguage: 'en' };

describe('configuration-aware localization validation', () => {
  it('reports missing translations with a source, component property and language', () => {
    const result = inspectLocalizedContent(
      {
        components: [
          {
            type: 'button',
            text: { en: 'Read', fr: 'Lire' },
            action: { type: 'external', target: { en: 'https://example.org/en' } },
          },
        ],
      },
      policy,
      'sections/resources.json',
    );
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        source: 'sections/resources.json',
        path: 'components[0].action.target.fr',
        code: 'I18N-002',
        severity: 'warning',
      }),
    );
  });
  it('checks every URL variant, including inactive unsafe values', () => {
    const result = inspectLocalizedContent(
      { type: 'external', target: { en: 'https://example.org', fr: 'https://user:secret@example.org' } },
      policy,
      'test.json',
    );
    expect(result.issues).toContainEqual(expect.objectContaining({ code: 'ACTION-001', path: 'target.fr' }));
    expect(JSON.stringify(result.issues)).not.toContain('secret');
  });
  it('rejects unconfigured languages and invalid translation value types', () => {
    const result = inspectLocalizedContent({ text: { en: 'A', de: 'B', fr: 4 } }, policy, 'test.json');
    expect(result.issues.map((issue) => issue.path)).toEqual(['text.de', 'text.fr']);
  });
  it('collects all asset variants for existence checks, using either directory convention', () => {
    const result = inspectLocalizedContent(
      {
        logo: { en: 'images/logo-en.svg', fr: 'images/fr/logo.svg' },
        components: [{ type: 'image', src: 'images/shared/earth.svg', alt: { en: 'Earth', fr: 'Terre' } }],
      },
      policy,
      'test.json',
    );
    expect(result.assets.map((asset) => asset.path)).toEqual(['logo.en', 'logo.fr', 'components[0].src']);
    expect(result.issues).toEqual([]);
  });
  it('identifies incomplete image variant pairs', () => {
    expect(
      inspectLocalizedContent(
        {
          type: 'image',
          src: { en: 'images/en.svg', fr: 'images/fr.svg' },
          fullSrc: { en: 'images/full.svg' },
          alt: { en: 'Map', fr: 'Carte' },
        },
        policy,
        'test.json',
      ).issues,
    ).toContainEqual(expect.objectContaining({ code: 'I18N-003', path: 'fullSrc.fr' }));
  });
  it('accepts configured additional languages and shared literal values', () => {
    expect(
      inspectLocalizedContent(
        { text: { en: 'Earth', de: 'Erde' } },
        { languages: ['en', 'de'], defaultLanguage: 'de' },
        'test.json',
      ).issues,
    ).toEqual([]);
    expect(inspectLocalizedContent({ text: 'Shared' }, policy, 'test.json').issues).toEqual([]);
  });
});
