import { provideHttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import type { ComponentNode, ContentComponent } from '../core/models/component.model';
import { EXTERNAL_DESTINATION_OPENER } from '../core/platform/external-destination';
import { IMAGE_VIEWER } from '../core/platform/image-viewer';
import { ComponentRegistryService } from '../core/services/component-registry.service';
import { LocalizationService } from '../core/services/localization.service';
import { NavigationService } from '../core/services/navigation.service';
import { ComponentRendererComponent } from '../engine/component-renderer/component-renderer.component';

import { registerComponents } from './register-components';

interface CustomDefinition extends ContentComponent {
  type: 'custom';
  text: string;
}
@Component({
  selector: 'app-test-custom',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<p>{{ node().definition.text }}</p>',
})
class CustomComponent {
  readonly node = input.required<ComponentNode<CustomDefinition>>();
}

describe('registered accessible component views', () => {
  const openImage = vi.fn();
  const openExternal = vi.fn();
  let registry: ComponentRegistryService;
  let localization: LocalizationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([]),
        { provide: IMAGE_VIEWER, useValue: { open: openImage } },
        { provide: EXTERNAL_DESTINATION_OPENER, useValue: { open: openExternal } },
      ],
    });
    registry = TestBed.inject(ComponentRegistryService);
    registerComponents(registry);
    localization = TestBed.inject(LocalizationService);
    localization.configure(['en', 'fr'], 'en');
    localization.setLanguage('en');
    vi.spyOn(TestBed.inject(NavigationService), 'resolve').mockImplementation((target) =>
      target === '/home' ? target : undefined,
    );
    openImage.mockReset();
    openExternal.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  function render(definitions: readonly unknown[]) {
    const fixture = TestBed.createComponent(ComponentRendererComponent);
    fixture.componentRef.setInput('nodes', registry.parseComponents(definitions, 'test.json'));
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    return { fixture, element };
  }

  it('renders semantic headings and updates language without replacing nodes', () => {
    const { fixture, element } = render([{ type: 'heading', level: 1, text: { en: 'Earth', fr: 'Terre' } }]);
    const heading = element.querySelector('h1');
    expect(heading?.textContent).toBe('Earth');
    localization.setLanguage('fr');
    fixture.detectChanges();
    expect(element.querySelector('h1')).toBe(heading);
    expect(heading?.textContent).toBe('Terre');
  });

  it('uses a level-2 heading by default', () => {
    expect(render([{ type: 'heading', text: 'Default' }]).element.querySelector('h2')?.textContent).toBe('Default');
  });

  it('renders simple paragraph text without treating HTML as markup', () => {
    const { element } = render([{ type: 'paragraph', text: '<img src=x onerror=alert(1)>' }]);
    expect(element.querySelector('p')?.textContent?.trim()).toBe('<img src=x onerror=alert(1)>');
    expect(element.querySelector('img')).toBeNull();
  });

  it('preserves fragment whitespace and uses one space between sentence objects', () => {
    const { element } = render([
      {
        type: 'paragraph',
        sentences: [
          { fragments: [{ text: 'Earth has a ' }, { text: 'Moon', bold: true }, { text: '.' }] },
          { text: 'Protect it.', italic: true },
        ],
      },
    ]);
    expect(element.querySelector('p')?.textContent?.trim()).toBe('Earth has a Moon. Protect it.');
    expect(element.querySelector('strong')?.textContent).toBe('Moon');
    expect(element.querySelector('em')?.textContent).toBe('Protect it.');
  });

  it('renders all supported formatting and links within fragments', () => {
    const { element } = render([
      {
        type: 'paragraph',
        sentences: [
          {
            fragments: [
              { text: 'under', underline: true },
              { text: 'old', strikethrough: true },
              { text: '2', superscript: true },
              { text: '3', subscript: true },
              { text: 'Home', action: { type: 'navigate', target: '/home' } },
            ],
          },
        ],
      },
    ]);
    for (const tag of ['u', 's', 'sup', 'sub']) expect(element.querySelector(tag)).not.toBeNull();
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/home');
  });

  it('renders nested cards and containers recursively', () => {
    const { element } = render([
      {
        type: 'container',
        ariaLabel: 'Group',
        children: [
          {
            type: 'card',
            title: 'Outer',
            children: [{ type: 'card', title: 'Inner', children: [{ type: 'paragraph', text: 'Deep content' }] }],
          },
        ],
      },
    ]);
    expect(element.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe('Group');
    expect(element.querySelectorAll('ion-card')).toHaveLength(2);
    expect(element.querySelector('ion-card-title, [role="heading"]')).toBeNull();
    expect(element.querySelector('app-paragraph p')?.textContent?.trim()).toBe('Deep content');
  });

  it('renders Ionic buttons and delegates actions through the platform interface', async () => {
    const { fixture, element } = render([
      { type: 'button', text: 'Read more', action: { type: 'external', target: 'https://example.org' } },
    ]);
    const button = element.querySelector('ion-button');
    expect(button?.type).toBe('button');
    button?.click();
    await fixture.whenStable();
    expect(openExternal).toHaveBeenCalledWith('https://example.org/');
  });

  it('renders safe external hyperlinks with actual destinations and link semantics', () => {
    const { element } = render([
      { type: 'link', text: 'A resource', action: { type: 'external', target: 'https://example.org' } },
    ]);
    const link = element.querySelector('a');
    expect(link?.getAttribute('href')).toBe('https://example.org/');
    expect(link?.rel).toBe('noopener noreferrer');
    expect(link?.target).toBe('_blank');
    link?.click();
    expect(openExternal).toHaveBeenCalledWith('https://example.org/');
  });

  it('accepts Ionic presentation options, icon placement and an explicit disabled state', () => {
    const { element } = render([
      {
        type: 'button',
        text: 'Continue',
        action: { type: 'navigate', target: '/home' },
        color: 'secondary',
        fill: 'outline',
        size: 'large',
        expand: 'block',
        shape: 'round',
        icon: 'arrow-forward-outline',
        iconPosition: 'end',
        disabled: true,
      },
    ]);
    const button = element.querySelector('ion-button');
    expect(button?.color).toBe('secondary');
    expect(button?.fill).toBe('outline');
    expect(button?.size).toBe('large');
    expect(button?.expand).toBe('block');
    expect(button?.shape).toBe('round');
    expect(button?.disabled).toBe(true);
    expect(element.querySelector('app-content-icon')?.getAttribute('slot')).toBe('end');
  });

  it('reports unavailable internal targets and disables the action', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { element } = render([{ type: 'button', text: 'Missing', action: { type: 'navigate', target: '/missing' } }]);
    expect(element.querySelector('ion-button')?.disabled).toBe(true);
    expect(element.textContent).toContain('Destination unavailable');
  });

  it('localizes image descriptions and opens the replaceable viewer', () => {
    const { fixture, element } = render([
      { type: 'image', src: 'images/mars.svg', alt: { en: 'Mars surface', fr: 'Surface de Mars' } },
    ]);
    const image = element.querySelector('img');
    expect(image?.getAttribute('src')).toBe('assets/content/images/mars.svg');
    expect(image?.alt).toBe('Mars surface');
    localization.setLanguage('fr');
    fixture.detectChanges();
    expect(image?.alt).toBe('Surface de Mars');
    expect(element.querySelector('button')?.getAttribute('aria-label')).toContain('Surface de Mars');
    element.querySelector('button')?.click();
    expect(openImage).toHaveBeenCalledWith({
      src: 'assets/content/images/mars.svg',
      alt: 'Surface de Mars',
      language: 'fr',
    });
  });

  it('keeps decorative images out of the accessibility tree and tab order', () => {
    const { element } = render([{ type: 'image', src: 'images/orbit.svg', decorative: true }]);
    expect(element.querySelector('img')?.alt).toBe('');
    expect(element.querySelector('img')?.getAttribute('aria-hidden')).toBe('true');
    expect(element.querySelector('button')).toBeNull();
  });

  it('handles missing images visibly', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { fixture, element } = render([{ type: 'image', src: 'images/missing.svg', alt: 'A missing illustration' }]);
    element.querySelector('img')?.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(element.textContent).toContain('Image unavailable');
    expect(element.querySelector('img')).toBeNull();
  });

  it('renders semantic dividers', () => {
    expect(render([{ type: 'divider' }]).element.querySelector('hr')).not.toBeNull();
  });

  it('renders a custom registered component without changing the renderer', () => {
    registry.register({
      type: 'custom',
      component: CustomComponent,
      schema: {
        type: 'object',
        required: ['type', 'text'],
        properties: { type: { const: 'custom' }, text: { type: 'string' } },
        additionalProperties: false,
      },
    });
    expect(render([{ type: 'custom', text: 'Extension content' }]).element.textContent).toContain('Extension content');
  });

  it('shows a controlled placeholder for an unknown component', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(render([{ type: 'unknown' }]).element.textContent).toContain('Content unavailable');
  });

  it('updates image assets, alternative text and captions without replacing the image', () => {
    const { fixture, element } = render([
      {
        type: 'image',
        src: { en: 'images/en.svg', fr: 'images/fr.svg' },
        fullSrc: { en: 'images/en-full.svg', fr: 'images/fr-full.svg' },
        alt: { en: 'Map', fr: 'Carte' },
        caption: { en: 'Read the map', fr: 'Lire la carte' },
      },
    ]);
    const image = element.querySelector('img');
    localization.setLanguage('fr');
    fixture.detectChanges();
    expect(element.querySelector('img')).toBe(image);
    expect(image?.getAttribute('src')).toBe('assets/content/images/fr.svg');
    expect(image?.alt).toBe('Carte');
    expect(image?.lang).toBe('fr');
    expect(element.querySelector('figcaption')?.textContent).toBe('Lire la carte');
    element.querySelector('button')?.click();
    expect(openImage).toHaveBeenCalledWith({ src: 'assets/content/images/fr-full.svg', alt: 'Carte', language: 'fr' });
  });

  it('resets a failed image when switching to a different language asset', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { fixture, element } = render([
      { type: 'image', src: { en: 'images/en.svg', fr: 'images/fr.svg' }, alt: { en: 'Map', fr: 'Carte' } },
    ]);
    element.querySelector('img')?.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(element.querySelector('img')).toBeNull();
    localization.setLanguage('fr');
    fixture.detectChanges();
    expect(element.querySelector('img')?.getAttribute('src')).toContain('/fr.svg');
  });

  it('marks fallback text and accessible names with their actual language', () => {
    const { fixture, element } = render([
      { type: 'heading', text: { en: 'English fallback' } },
      {
        type: 'button',
        text: { en: 'Open', fr: 'Ouvrir' },
        ariaLabel: { en: 'Open information' },
        action: { type: 'navigate', target: '/home' },
      },
    ]);
    localization.setLanguage('fr');
    fixture.detectChanges();
    expect(element.querySelector('h2')?.lang).toBe('en');
    expect(element.querySelector('ion-button')?.lang).toBe('en');
    expect(element.querySelector('ion-button span')?.getAttribute('lang')).toBe('fr');
  });

  it('updates external button targets at activation and keeps internal routes stable', () => {
    const { fixture, element } = render([
      {
        type: 'button',
        text: { en: 'Canada', fr: 'Canada' },
        action: {
          type: 'external',
          target: { en: 'https://www.canada.ca/en.html', fr: 'https://www.canada.ca/fr.html' },
        },
      },
      { type: 'link', text: 'Home', action: { type: 'navigate', target: '/home' } },
    ]);
    const button = element.querySelector('ion-button');
    button?.click();
    expect(openExternal).toHaveBeenLastCalledWith('https://www.canada.ca/en.html');
    localization.setLanguage('fr');
    fixture.detectChanges();
    button?.click();
    expect(openExternal).toHaveBeenLastCalledWith('https://www.canada.ca/fr.html');
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/home');
  });

  it('updates inline hyperlink URLs, text, names and surrounding whitespace', () => {
    const { fixture, element } = render([
      {
        type: 'paragraph',
        sentences: [
          {
            fragments: [
              { text: { en: 'Visit ', fr: 'Consultez ' } },
              {
                text: { en: 'the guide', fr: 'le guide' },
                ariaLabel: { en: 'the visitor guide', fr: 'le guide de visite' },
                bold: true,
                action: { type: 'external', target: { en: 'https://example.org/en', fr: 'https://example.org/fr' } },
              },
              { text: '.' },
            ],
          },
        ],
      },
    ]);
    const link = element.querySelector('a');
    expect(link?.getAttribute('href')).toBe('https://example.org/en');
    localization.setLanguage('fr');
    fixture.detectChanges();
    expect(element.querySelector('a')).toBe(link);
    expect(link?.getAttribute('href')).toBe('https://example.org/fr');
    expect(link?.getAttribute('aria-label')).toBe('le guide de visite');
    expect(link?.lang).toBe('fr');
    expect(element.querySelector('p')?.textContent?.trim()).toBe('Consultez le guide.');
    link?.click();
    expect(openExternal).toHaveBeenLastCalledWith('https://example.org/fr');
  });
  it('does not announce a decorative image load failure', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { fixture, element } = render([{ type: 'image', src: 'images/decorative.svg', decorative: true, alt: '' }]);
    element.querySelector('img')?.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(element.querySelector('[role="status"], button')).toBeNull();
    expect(element.textContent?.trim()).toBe('');
  });
  it('does not mix an untranslated viewer control prefix into an image description', () => {
    localization.configure(['en', 'de'], 'en');
    localization.setLanguage('de');
    const { element } = render([{ type: 'image', src: 'images/earth.svg', alt: { en: 'Earth', de: 'Erde' } }]);
    expect(element.querySelector('button')?.getAttribute('aria-label')).toBe('Erde');
    expect(element.querySelector('button')?.getAttribute('lang')).toBe('de');
  });
});
