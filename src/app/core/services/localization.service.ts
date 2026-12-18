import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

import type { ImageDefinition } from '../models/component.model';
import type {
  Language,
  LocalizedText,
  LocalizedResolution,
  UiMessageKey,
  UiTranslations,
} from '../models/localization.model';
import { resolveLocalizedImage, resolveLocalizedValue } from '../utilities/localized-value';
import type { LocalizedImage } from '../utilities/localized-value';

import { ContentIssuesService } from './content-issues.service';

const messages = {
  openMenu: ['Open navigation menu', 'Ouvrir le menu de navigation'],
  closeMenu: ['Close navigation menu', 'Fermer le menu de navigation'],
  back: ['Back', 'Retour'],
  overview: ['Overview', 'Vue d’ensemble'],
  subsections: ['Subsections', 'Sous-sections'],
  exploreSections: ['Explore sections', 'Explorer les sections'],
  exploreChildren: ['Explore subsections', 'Explorer les sous-sections'],
  noSections: ['No sections to display.', 'Aucune section à afficher.'],
  navigation: ['Sections', 'Sections'],
  language: ['Language', 'Langue'],
  skip: ['Skip to content', 'Aller au contenu'],
  loading: ['Loading application…', 'Chargement de l’application…'],
  configurationError: ['Application configuration could not be loaded.', 'Impossible de charger la configuration.'],
  unavailable: ['Content unavailable', 'Contenu indisponible'],
  notFound: ['Page not found', 'Page introuvable'],
  returnHome: ['Return to the first section', 'Retour à la première section'],
  diagnostics: ['Content diagnostics', 'Diagnostics du contenu'],
  imageUnavailable: ['Image unavailable', 'Image indisponible'],
  viewImage: ['Open image viewer', 'Ouvrir la visionneuse'],
  close: ['Close image viewer', 'Fermer la visionneuse'],
  zoomIn: ['Zoom in', 'Agrandir'],
  zoomOut: ['Zoom out', 'Réduire'],
  viewer: ['Image viewer', 'Visionneuse'],
  invalidAction: ['Destination unavailable', 'Destination indisponible'],
} as const;

@Injectable({ providedIn: 'root' })
export class LocalizationService {
  private readonly document = inject(DOCUMENT);
  private readonly issues = inject(ContentIssuesService);
  private readonly selected = signal<Language>('en');
  private readonly available = signal<readonly Language[]>(['en', 'fr']);
  readonly language = this.selected.asReadonly();
  readonly languages = this.available.asReadonly();
  private readonly defaultSelection = signal<Language>('en');
  readonly defaultLanguage = this.defaultSelection.asReadonly();
  private readonly overrides = signal<UiTranslations>({});
  private readonly storageKey = 'appstractify.language';

  configure(languages: readonly Language[], defaultLanguage: Language, ui: UiTranslations = {}): void {
    this.available.set(languages);
    this.defaultSelection.set(defaultLanguage);
    this.overrides.set(ui);
    let saved: string | null = null;
    try {
      saved = this.document.defaultView?.localStorage.getItem(this.storageKey) ?? null;
    } catch {
      this.storageWarning('Language preference could not be read; using the configured default.');
    }
    this.setLanguage(languages.find((language) => language === saved) ?? defaultLanguage);
  }

  setLanguage(language: Language): void {
    if (!this.available().includes(language)) return;
    this.selected.set(language);
    this.document.documentElement.lang = language;
    try {
      this.document.defaultView?.localStorage.setItem(this.storageKey, language);
    } catch {
      this.storageWarning('Language preference could not be saved; switching still works for this session.');
    }
  }

  resolve(value: LocalizedText | undefined, language = this.language()): LocalizedResolution {
    return resolveLocalizedValue(value, language, {
      languages: this.languages(),
      defaultLanguage: this.defaultLanguage(),
    });
  }

  text(value: LocalizedText | undefined, language = this.language()): string {
    return this.resolve(value, language).value ?? '';
  }

  image(value: ImageDefinition): LocalizedImage {
    return resolveLocalizedImage(value, this.language(), {
      languages: this.languages(),
      defaultLanguage: this.defaultLanguage(),
    });
  }

  uiValue(key: UiMessageKey): LocalizedText {
    return this.overrides()[key] ?? { en: messages[key][0], fr: messages[key][1] };
  }

  uiLanguage(key: UiMessageKey, language = this.language()): string | undefined {
    return this.resolveUi(key, language).language;
  }

  ui(key: UiMessageKey, language = this.language()): string {
    return this.resolveUi(key, language).value ?? '';
  }

  languageName(language: Language): string {
    const name = new Intl.DisplayNames([language], { type: 'language' }).of(language) ?? language;
    return name.charAt(0).toLocaleUpperCase(language) + name.slice(1);
  }

  private resolveUi(key: UiMessageKey, language: Language): LocalizedResolution {
    return resolveLocalizedValue(this.uiValue(key), language, {
      languages: [...new Set([...this.languages(), 'en', 'fr'])],
      defaultLanguage: this.defaultLanguage(),
    });
  }

  private storageWarning(message: string): void {
    this.issues.report({
      severity: 'warning',
      code: 'LANG-STORAGE',
      source: 'browser storage',
      path: this.storageKey,
      message,
    });
  }
}
