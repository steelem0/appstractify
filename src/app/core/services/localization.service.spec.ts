import { TestBed } from '@angular/core/testing';

import { LocalizePipe } from '../pipes/localize.pipe';
import { WebImageViewerService } from '../platform/image-viewer';

import { ContentIssuesService } from './content-issues.service';
import { LocalizationService } from './localization.service';

describe('reactive localization', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('persists the selection and sets the document language', () => {
    const service = TestBed.inject(LocalizationService);
    service.configure(['en', 'fr'], 'en');
    service.setLanguage('fr');
    expect(service.language()).toBe('fr');
    expect(document.documentElement.lang).toBe('fr');
    expect(localStorage.getItem('appstractify.language')).toBe('fr');
    expect(service.text({ en: 'Earth', fr: 'Terre' })).toBe('Terre');
  });

  it('restores only a configured language and ignores unavailable selections', () => {
    localStorage.setItem('appstractify.language', 'fr');
    const service = TestBed.inject(LocalizationService);
    service.configure(['en'], 'en');
    service.setLanguage('fr');
    expect(service.language()).toBe('en');
  });

  it('restores a saved supported language', () => {
    localStorage.setItem('appstractify.language', 'fr');
    const service = TestBed.inject(LocalizationService);
    service.configure(['en', 'fr'], 'en');
    expect(service.language()).toBe('fr');
  });

  it('continues switching when storage is unavailable and reports the limitation', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Unavailable');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Unavailable');
    });
    const service = TestBed.inject(LocalizationService);
    service.configure(['en', 'fr'], 'en');
    service.setLanguage('fr');
    expect(service.language()).toBe('fr');
    expect(TestBed.inject(ContentIssuesService).issues()[0].code).toBe('LANG-STORAGE');
  });

  it('supports additional configured languages and localized framework UI', () => {
    const service = TestBed.inject(LocalizationService);
    service.configure(['en', 'de'], 'de', { back: { en: 'Back', de: 'Zurück' } });
    expect(service.text({ en: 'Earth', de: 'Erde' })).toBe('Erde');
    expect(service.ui('back')).toBe('Zurück');
    expect(service.uiLanguage('back')).toBe('de');
    expect(service.ui('close')).toBe('Close image viewer');
    expect(service.uiLanguage('close')).toBe('en');
    expect(service.languageName('de')).toBe('Deutsch');
  });

  it('uses an explicit language argument in the pure pipe', () => {
    const pipe = TestBed.runInInjectionContext(() => new LocalizePipe());
    expect(pipe.transform({ en: 'Earth', fr: 'Terre' }, 'fr')).toBe('Terre');
    expect(pipe.transform(undefined, 'en')).toBe('');
  });

  it('closes an open viewer when the active language changes', () => {
    const service = TestBed.inject(LocalizationService);
    service.configure(['en', 'fr'], 'en');
    const viewer = TestBed.inject(WebImageViewerService);
    viewer.open({ src: 'assets/content/images/en.svg', alt: 'English diagram', language: 'en' });
    expect(viewer.image()).not.toBeNull();
    service.setLanguage('fr');
    expect(viewer.image()).toBeNull();
  });
});
