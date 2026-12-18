import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { ComponentRegistryService } from '../../core/services/component-registry.service';
import { LocalizationService } from '../../core/services/localization.service';
import { SectionLoaderService } from '../../core/services/section-loader.service';
import { ComponentRendererComponent } from '../../engine/component-renderer/component-renderer.component';
import { registerComponents } from '../register-components';

import { ContentIconComponent } from './content-icon.component';
import { SectionNavigationComponent } from './section-navigation.component';

@Component({
  selector: 'app-test-navigation',
  imports: [SectionNavigationComponent, ComponentRendererComponent],
  template: '<app-section-navigation [sections]="sections.tree()" /><app-component-renderer [nodes]="nodes" />',
})
class NavigationTestComponent {
  readonly sections = inject(SectionLoaderService);
  readonly nodes = inject(ComponentRegistryService).parseComponents(
    [{ type: 'section-menu', source: 'root' }],
    'home.json',
    'components',
    '/home',
  );
}

const localized = { en: 'Guide', fr: 'Guide français' };
const description = { en: 'Choose a topic.', fr: 'Choisissez un sujet.' };

describe('section navigation from shared metadata', () => {
  let loader: SectionLoaderService;
  let registry: ComponentRegistryService;
  let http: HttpTestingController;
  let localization: LocalizationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideIonicAngular({ animated: false }),
      ],
    });
    registry = TestBed.inject(ComponentRegistryService);
    registerComponents(registry);
    loader = TestBed.inject(SectionLoaderService);
    http = TestBed.inject(HttpTestingController);
    localization = TestBed.inject(LocalizationService);
    localization.configure(['en', 'fr'], 'en');
    localization.setLanguage('en');
  });
  afterEach(() => {
    http.verify();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  async function load(extra = false, updated = false): Promise<void> {
    const result = loader.load(['home', 'guide', ...(extra ? ['new-section'] : [])]);
    http.expectOne('assets/content/sections/home.json').flush({ title: 'Home' });
    http.expectOne('assets/content/sections/guide.json').flush({
      title: updated ? 'Updated guide' : localized,
      description: updated ? 'Updated description' : description,
      icon: updated ? 'book-outline' : 'compass-outline',
      image: { en: 'images/earth.svg', fr: 'images/mars.svg' },
      sections: ['first', 'second'],
    });
    if (extra) http.expectOne('assets/content/sections/new-section.json').flush({});
    await vi.waitFor(() => {
      http.expectOne('assets/content/sections/guide/first.json').flush({ title: 'First topic' });
      http.expectOne('assets/content/sections/guide/second.json').flush({ title: 'Second topic' });
    });
    await result;
  }

  function render(definition: Record<string, unknown>, owner = '/home') {
    const fixture = TestBed.createComponent(ComponentRendererComponent);
    fixture.componentRef.setInput('nodes', registry.parseComponents([definition], 'test.json', 'components', owner));
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    return { fixture, element };
  }

  it('uses root metadata in configured order and excludes its own section', async () => {
    await load();
    const { element } = render({ type: 'section-menu', source: 'root' });
    expect(Array.from(element.querySelectorAll('a')).map((link) => link.getAttribute('href'))).toEqual(['/guide']);
    expect(element.textContent).toContain('Choose a topic.');
    expect(element.querySelector('img')?.alt).toBe('');
    expect(element.querySelector('nav')?.getAttribute('data-layout')).toBe('cards');
  });

  it('keeps the owning section context through nested cards', async () => {
    await load();
    const { element } = render(
      { type: 'card', children: [{ type: 'container', children: [{ type: 'section-menu', source: 'children' }] }] },
      '/guide',
    );
    expect(Array.from(element.querySelectorAll('a')).map((link) => link.getAttribute('href'))).toEqual([
      '/guide/first',
      '/guide/second',
    ]);
  });

  it.each(['cards', 'grid', 'list'])('supports the %s layout and optional presentation flags', async (layout) => {
    await load();
    const { element } = render({
      type: 'section-menu',
      source: 'root',
      layout,
      showIcons: false,
      showDescriptions: false,
    });
    expect(element.querySelector('nav')?.getAttribute('data-layout')).toBe(layout);
    expect(element.querySelector('.destination-icon, ion-item app-content-icon')).toBeNull();
    expect(element.textContent).not.toContain('Choose a topic.');
  });

  it('switches title, description and accessible name without replacing destination links', async () => {
    await load();
    const { fixture, element } = render({ type: 'section-menu', source: 'root' });
    const link = element.querySelector('a');
    localization.setLanguage('fr');
    fixture.detectChanges();
    expect(element.querySelector('a')).toBe(link);
    expect(link?.getAttribute('aria-label')).toBe('Guide français');
    expect(element.querySelector('img')?.getAttribute('src')).toBe('assets/content/images/mars.svg');
    expect(element.textContent).toContain('Choisissez un sujet.');
  });

  it('updates the side menu and cards together when JSON sections or metadata change', async () => {
    await load();
    const fixture = TestBed.createComponent(NavigationTestComponent);
    fixture.detectChanges();
    await load(true, true);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const sidebar = element.querySelector('app-section-navigation');
    const cards = element.querySelector('app-section-menu');
    for (const presentation of [sidebar, cards]) {
      expect(presentation?.textContent).toContain('Updated guide');
      expect(presentation?.textContent).toContain('Updated description');
      expect(presentation?.textContent).toContain('New Section');
      expect(presentation?.querySelector<HTMLIonIconElement>('app-content-icon ion-icon')?.src).toContain(
        'assets/ionicons/',
      );
    }
    expect(cards?.querySelector<HTMLIonIconElement>('.destination-icon ion-icon')?.src).toContain('book-outline.svg');
    expect(sidebar?.querySelector<HTMLIonIconElement>('ion-item[slot="header"] ion-icon')?.src).toContain(
      'book-outline.svg',
    );
  });

  it('shows a localized empty state when the section has no children', async () => {
    await load();
    const { fixture, element } = render({ type: 'section-menu' });
    expect(element.textContent).toContain('No sections to display.');
    localization.setLanguage('fr');
    fixture.detectChanges();
    expect(element.textContent).toContain('Aucune section à afficher.');
  });

  it('falls back gracefully when optional navigation artwork fails', async () => {
    await load();
    const { fixture, element } = render({ type: 'section-menu', source: 'root' });
    element.querySelector('img')?.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(element.querySelector('img')).toBeNull();
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/guide');
  });

  it('uses a safe local fallback for missing or unknown icons', () => {
    const fixture = TestBed.createComponent(ContentIconComponent);
    fixture.componentRef.setInput('name', '../../unsafe');
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('ion-icon')?.src).toBe('assets/ionicons/folder-outline.svg');
  });

  it.each([
    { type: 'section-menu', source: '../private' },
    { type: 'section-menu', layout: 'carousel' },
    { type: 'section-menu', showIcons: 'yes' },
    { type: 'button', text: 'Bad', color: 'invisible', action: { type: 'navigate', target: '/home' } },
  ])('validates new definitions before rendering', (definition) => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(registry.parseComponents([definition], 'test.json')[0].definition).toBeNull();
  });
});
