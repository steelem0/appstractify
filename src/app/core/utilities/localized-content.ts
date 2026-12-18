import type { ContentIssue } from '../models/application.model';
import type { LocalizationPolicy } from '../models/localization.model';
import { UI_MESSAGE_KEYS } from '../models/localization.model';

import { contentImagePath, externalUrl } from './content-paths';
import { resolveLocalizedValue } from './localized-value';
import { isRecord } from './records';

export interface AssetReference {
  source: string;
  path: string;
  asset: string;
}
export interface ContentInspection {
  issues: ContentIssue[];
  assets: AssetReference[];
}
const languagePattern = /^[a-z]{2,3}(?:-[A-Z][a-z]{3})?(?:-(?:[A-Z]{2}|[0-9]{3}))?$/;
const textFields = new Set(['name', 'title', 'description', 'text', 'ariaLabel', 'alt', 'caption']);
const assetFields = new Set(['src', 'fullSrc', 'image', 'logo']);

/** Configuration-aware checks shared by the runtime and documentation validator. */
export function inspectLocalizedContent(value: unknown, policy: LocalizationPolicy, source: string): ContentInspection {
  const result: ContentInspection = { issues: [], assets: [] };
  const report = (code: string, path: string, message: string, severity: ContentIssue['severity'] = 'error'): void => {
    result.issues.push({ code, source, path, message, severity });
  };
  function field(value: unknown, path: string, kind: 'text' | 'asset' | 'url'): void {
    const scalar = (entry: unknown, location: string): void => {
      if (typeof entry !== 'string') {
        report('I18N-001', location, 'A localized value must be a string.');
        return;
      }
      if (kind === 'asset') {
        if (!contentImagePath(entry))
          report('ASSET-PATH', location, 'Use a safe local images/ path with a supported image extension.');
        else result.assets.push({ source, path: location, asset: entry });
      } else if (kind === 'url' && !externalUrl(entry))
        report(
          'ACTION-001',
          location,
          'Unsafe or invalid external URL. Only HTTP(S) URLs without credentials or control characters are supported.',
        );
      else if (kind === 'text' && /{{\s*lang\s*\|/.test(entry))
        report(
          'I18N-LEGACY',
          location,
          'Inline localization expressions are no longer evaluated. Use a language object.',
          'warning',
        );
    };
    if (typeof value === 'string') {
      scalar(value, path);
      return;
    }
    if (!isRecord(value) || !Object.keys(value).length) {
      report('I18N-001', path, 'Provide a string or a non-empty language object.');
      return;
    }
    const entries: Record<string, string> = {};
    for (const [language, entry] of Object.entries(value)) {
      if (!languagePattern.test(language) || !policy.languages.includes(language))
        report('I18N-001', path + '.' + language, 'Translation language is not configured for this application.');
      scalar(entry, path + '.' + language);
      if (typeof entry === 'string') entries[language] = entry;
    }
    for (const language of policy.languages)
      if (!Object.hasOwn(value, language)) {
        const fallback = resolveLocalizedValue(entries, language, policy).language;
        report(
          'I18N-002',
          path + '.' + language,
          fallback
            ? `Translation is missing. The ${fallback} value will be used where compatible.`
            : 'Translation is missing and no configured fallback is available.',
          fallback ? 'warning' : 'error',
        );
      }
  }
  function image(value: Record<string, unknown>, path: string): void {
    const src = value['src'];
    const fullSrc = value['fullSrc'];
    const alt = value['alt'];
    const values = [src, fullSrc, ...(value['decorative'] === true ? [] : [alt])];
    const maps = values.filter(isRecord);
    if (!maps.length || ![src, fullSrc].some(isRecord)) return;
    for (const language of policy.languages) {
      if (!maps.some((entry) => Object.hasOwn(entry, language))) continue;
      for (const key of ['src', 'fullSrc', ...(value['decorative'] === true ? [] : ['alt']), 'caption', 'ariaLabel']) {
        const entry = value[key];
        if (isRecord(entry) && !Object.hasOwn(entry, language))
          report(
            'I18N-003',
            (path ? path + '.' : '') + key + '.' + language,
            'Incomplete image variant. Asset sources and their descriptions must use the same language.',
          );
      }
    }
  }
  function walk(value: unknown, path = ''): void {
    if (Array.isArray(value)) {
      value.forEach((entry: unknown, index) => walk(entry, `${path}[${index}]`));
      return;
    }
    if (!isRecord(value)) return;
    if (value['type'] === 'image') image(value, path);
    for (const [key, entry] of Object.entries(value)) {
      const location = path ? path + '.' + key : key;
      if (textFields.has(key)) field(entry, location, 'text');
      else if (assetFields.has(key)) field(entry, location, 'asset');
      else if (key === 'target' && value['type'] === 'external') field(entry, location, 'url');
      else if (key === 'ui' && isRecord(entry))
        for (const [name, text] of Object.entries(entry)) field(text, location + '.' + name, 'text');
      else walk(entry, location);
    }
  }
  walk(value);
  if (isRecord(value) && Array.isArray(value['languages'])) {
    const ui = isRecord(value['ui']) ? value['ui'] : {};
    for (const language of policy.languages.filter((entry) => entry !== 'en' && entry !== 'fr')) {
      for (const key of UI_MESSAGE_KEYS)
        if (!isRecord(ui[key]) || !Object.hasOwn(ui[key], language)) {
          if (typeof ui[key] === 'string') continue;
          report(
            'I18N-004',
            `ui.${key}.${language}`,
            'Framework control translation is missing. Built-in English/French fallback will be used.',
            'warning',
          );
        }
    }
  }
  return result;
}
