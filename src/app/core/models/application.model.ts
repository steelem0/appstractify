import type { Language, LocalizedText, LocalizedAsset, UiTranslations } from './localization.model';

export interface ApplicationConfig {
  name: LocalizedText;
  version: string;
  logo?: LocalizedAsset;
  ui?: UiTranslations;
  languages: readonly Language[];
  defaultLanguage: Language;
  sections: readonly string[];
}

export interface ContentIssue {
  severity: 'fatal' | 'error' | 'warning';
  code: string;
  source: string;
  path: string;
  message: string;
  suggestion?: string;
}
