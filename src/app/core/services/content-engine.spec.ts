import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { registerComponents } from '../../components/register-components';
import { HeadingComponent } from '../../components/typography/heading.component';

import { AppConfigService } from './app-config.service';
import { ComponentRegistryService } from './component-registry.service';
import { ContentIssuesService } from './content-issues.service';
import { SchemaValidatorService } from './schema-validator.service';
import { SectionLoaderService } from './section-loader.service';

const config = {
  name: 'Test application',
  version: '1.0',
  languages: ['en', 'fr'],
  defaultLanguage: 'en',
  sections: ['home'],
};

describe('validated content engine', () => {
  let http: HttpTestingController;
  let loader: SectionLoaderService;
  let registry: ComponentRegistryService;
  let issues: ContentIssuesService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    http = TestBed.inject(HttpTestingController);
    registry = TestBed.inject(ComponentRegistryService);
    registerComponents(registry);
    loader = TestBed.inject(SectionLoaderService);
    issues = TestBed.inject(ContentIssuesService);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    localStorage.clear();
  });

  afterEach(() => {
    http.verify();
    vi.restoreAllMocks();
  });

  async function flush(path: string, body: Record<string, unknown>): Promise<void> {
    await vi.waitFor(() => {
      http.expectOne(`assets/content/${path}.json`).flush(body);
    });
  }

  it('loads arbitrary nested sections, preserving author order and generated titles', async () => {
    const loaded = loader.load(['home', 'solar-system']);
    await flush('sections/solar-system', { sections: ['earth', 'mars'] });
    await flush('sections/home', {});
    await flush('sections/solar-system/mars', { title: 'The Red Planet', sections: ['exploration'] });
    await flush('sections/solar-system/earth', {});
    await flush('sections/solar-system/mars/exploration', {});
    const tree = await loaded;
    expect(tree.map((section) => section.path)).toEqual(['/home', '/solar-system']);
    expect(tree[1].title).toBe('Solar System');
    expect(tree[1].sections.map((section) => section.slug)).toEqual(['earth', 'mars']);
    expect(loader.find('/solar-system/mars')?.title).toBe('The Red Planet');
    expect(loader.find('/solar-system/mars/exploration')?.source).toBe(
      'assets/content/sections/solar-system/mars/exploration.json',
    );
  });

  it('diagnoses duplicate and invalid slugs before making requests', async () => {
    const loaded = loader.load(['home', '../private', 'home']);
    await flush('sections/home', {});
    expect(await loaded).toHaveLength(1);
    expect(issues.issues().map((issue) => issue.code)).toEqual(['SECTION-SLUG', 'SECTION-DUPLICATE']);
  });

  it('retains a controlled error route for missing files', async () => {
    const loaded = loader.load(['missing']);
    http.expectOne('assets/content/sections/missing.json').flush('', { status: 404, statusText: 'Not Found' });
    expect((await loaded)[0].error).toContain('not found');
    expect(issues.issues()[0]).toMatchObject({ code: 'SECTION-LOAD', source: 'assets/content/sections/missing.json' });
  });

  it('retains invalid sections without crashing', async () => {
    const loaded = loader.load(['invalid']);
    await flush('sections/invalid', { sections: ['../private'] });
    expect((await loaded)[0].error).toContain('Invalid section');
    expect(issues.issues()[0].path).toBe('sections[0]');
  });

  it('isolates invalid children and unknown types while retaining a valid container', () => {
    const nodes = registry.parseComponents(
      [
        {
          type: 'card',
          children: [
            { type: 'paragraph', text: 'Kept' },
            { type: 'image', src: 'images/mars.svg' },
            { type: 'unknown' },
          ],
        },
      ],
      'sections/test.json',
    );
    expect(nodes[0].definition?.type).toBe('card');
    expect(nodes[0].children[0].definition?.type).toBe('paragraph');
    expect(nodes[0].children[1].definition).toBeNull();
    expect(nodes[0].children[2].definition).toBeNull();
    expect(issues.issues()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: 'sections/test.json',
          path: 'components[0].children[1].alt',
          code: 'SCHEMA-001',
        }),
      ]),
    );
  });

  it('detects duplicate component identities', () => {
    const nodes = registry.parseComponents(
      [
        { type: 'divider', id: 'same' },
        { type: 'divider', id: 'same' },
      ],
      'test.json',
    );
    expect(nodes[1].definition).toBeNull();
    expect(issues.issues()[0].code).toBe('COMPONENT-ID');
  });

  it('resolves registered views and prevents duplicate registrations', () => {
    expect(registry.resolve('heading')).toBe(HeadingComponent);
    expect(registry.resolve('unknown')).toBeUndefined();
    expect(() => registerComponents(registry)).toThrow('already registered');
  });

  it.each([
    { type: 'heading', text: 'Bad rank', level: 7 },
    { type: 'paragraph', text: 'Both', sentences: [{ text: 'Neither' }] },
    { type: 'paragraph', sentences: [{ fragments: [{ text: 'x', superscript: true, subscript: true }] }] },
    { type: 'image', decorative: true, alt: 'Informative', src: 'images/mars.svg' },
    { type: 'image', src: 'images/../secret.svg', alt: 'Bad path' },
    { type: 'link', text: 'Unsafe', action: { type: 'external', target: 'javascript:alert(1)' } },
    { type: 'container', unexpected: true },
  ])('rejects invalid built-in properties: $type', (definition) => {
    expect(registry.parseComponents([definition], 'test.json')[0].definition).toBeNull();
  });

  it('reports incomplete translations and heading hierarchy problems', async () => {
    const loaded = loader.load(['home']);
    await flush('sections/home', {
      title: { en: 'Home' },
      components: [{ type: 'heading', text: 'Skipped', level: 4 }],
    });
    await loaded;
    expect(issues.issues().map((issue) => issue.code)).toEqual(['I18N-002', 'A11Y-HEADING']);
  });

  it('validates configuration before setting up generated routes', async () => {
    const app = TestBed.inject(AppConfigService);
    const loaded = app.load();
    await flush('app', config);
    await flush('sections/home', {});
    await loaded;
    expect(app.state()).toBe('ready');
    expect(TestBed.inject(Router).config.map((route) => route.path)).toEqual(['', 'home', '**']);
  });

  it.each([
    { ...config, sections: ['../secret'] },
    { ...config, defaultLanguage: 'de' },
    { ...config, languages: ['en'], defaultLanguage: 'fr' },
  ])('handles invalid configuration as a fatal error', async (definition) => {
    const app = TestBed.inject(AppConfigService);
    const loaded = app.load();
    await flush('app', definition);
    await loaded;
    expect(app.state()).toBe('error');
    expect(issues.issues()[0].severity).toBe('fatal');
  });

  it('handles a missing application configuration', async () => {
    const app = TestBed.inject(AppConfigService);
    const loaded = app.load();
    http.expectOne('assets/content/app.json').flush('', { status: 404, statusText: 'Not Found' });
    await loaded;
    expect(app.state()).toBe('error');
    expect(issues.issues()[0].code).toBe('CONFIG-LOAD');
  });

  it('rejects unknown application properties with a useful property path', () => {
    const schemas = TestBed.inject(SchemaValidatorService);
    expect(schemas.validate(schemas.application, { ...config, wrong: true }, 'app.json', '', 'fatal')).toBe(false);
    expect(issues.issues()[0].path).toBe('wrong');
  });

  it.each([
    { type: 'heading', text: {} },
    { type: 'heading', text: { en: 1, fr: 'Titre' } },
    { type: 'heading', text: { english: 'Wrong key' } },
    { type: 'image', src: { en: 'images/earth.svg', fr: '../private.svg' }, alt: 'Earth' },
    { type: 'image', src: 'images/earth.svg', decorative: true, alt: { en: '' } },
    { type: 'image', src: 'images/earth.svg', decorative: true, fullSrc: 'images/full.svg' },
    {
      type: 'button',
      text: 'Unsafe',
      action: { type: 'external', target: { en: 'https://example.org', fr: 'javascript:alert(1)' } },
    },
    {
      type: 'button',
      text: 'Unsafe',
      action: { type: 'external', target: { en: 'https://example.org', fr: 'https://user:password@example.org' } },
    },
    { type: 'button', text: 'Home', action: { type: 'navigate', target: { en: '/home', fr: '/home' } } },
  ])('validates every localized variant with its own field rules', (definition) => {
    expect(registry.parseComponents([definition], 'test.json')[0].definition).toBeNull();
  });

  it('checks inactive asset variants with HEAD requests and reports the affected language', async () => {
    const schemas = TestBed.inject(SchemaValidatorService);
    schemas.beginContentValidation();
    schemas.checkLocalizations(
      {
        components: [
          { type: 'image', src: { en: 'images/en.svg', fr: 'images/fr.svg' }, alt: { en: 'Map', fr: 'Carte' } },
        ],
      },
      'sections/test.json',
    );
    const checked = schemas.checkAssets();
    const en = http.expectOne('assets/content/images/en.svg');
    expect(en.request.method).toBe('HEAD');
    en.flush(null);
    http.expectOne('assets/content/images/fr.svg').flush(null, { status: 404, statusText: 'Not Found' });
    await checked;
    expect(issues.issues()).toContainEqual(
      expect.objectContaining({ code: 'ASSET-001', path: 'components[0].src.fr', source: 'sections/test.json' }),
    );
  });

  it('deduplicates asset checks and treats HTML asset rewrites as missing files', async () => {
    const schemas = TestBed.inject(SchemaValidatorService);
    schemas.beginContentValidation();
    schemas.checkLocalizations({ logo: 'images/same.svg', image: 'images/same.svg' }, 'test.json');
    const checked = schemas.checkAssets();
    http.expectOne('assets/content/images/same.svg').flush(null, { headers: { 'content-type': 'text/html' } });
    await checked;
    expect(issues.issues().filter((issue) => issue.code === 'ASSET-001')).toHaveLength(2);
  });
  it('rejects unusable translations while preserving a valid parent and sibling', () => {
    const nodes = registry.parseComponents(
      [
        {
          type: 'card',
          children: [
            { type: 'button', text: { de: 'Öffnen' }, action: { type: 'navigate', target: '/home' } },
            { type: 'paragraph', text: 'Still readable' },
          ],
        },
      ],
      'test.json',
    );
    expect(nodes[0].definition?.type).toBe('card');
    expect(nodes[0].children[0].definition).toBeNull();
    expect(nodes[0].children[1].definition?.type).toBe('paragraph');
    expect(issues.issues()).toContainEqual(
      expect.objectContaining({ code: 'I18N-002', severity: 'error', path: 'components[0].children[0].text.en' }),
    );
  });
});
