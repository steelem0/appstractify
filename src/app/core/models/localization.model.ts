/** Supported content language tags are validated by the shared JSON Schema. */
export type Language = string;
export type LocalizedValue<T = string> = T | Readonly<Record<Language, T>>;
export type LocalizedText = LocalizedValue<string>;
export type LocalizedAsset = LocalizedValue<string>;
export type LocalizedUrl = LocalizedValue<string>;

export interface LocalizationPolicy {
  languages: readonly Language[];
  defaultLanguage: Language;
}

export interface LocalizedResolution {
  value: string | undefined;
  language: Language | undefined;
  fallback: boolean;
}

export const UI_MESSAGE_KEYS = [
  'openMenu',
  'closeMenu',
  'back',
  'overview',
  'subsections',
  'exploreSections',
  'exploreChildren',
  'noSections',
  'navigation',
  'language',
  'skip',
  'loading',
  'configurationError',
  'unavailable',
  'notFound',
  'returnHome',
  'diagnostics',
  'imageUnavailable',
  'viewImage',
  'close',
  'zoomIn',
  'zoomOut',
  'viewer',
  'invalidAction',
] as const;
export type UiMessageKey = (typeof UI_MESSAGE_KEYS)[number];
export type UiTranslations = Readonly<Partial<Record<UiMessageKey, LocalizedText>>>;
