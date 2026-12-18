import type { ImageDefinition } from '../models/component.model';
import type { LocalizedResolution, LocalizedText, LocalizationPolicy } from '../models/localization.model';

export function languageOrder(language: string, policy: LocalizationPolicy): readonly string[] {
  return [...new Set([language, policy.defaultLanguage, ...policy.languages])].filter((key) =>
    policy.languages.includes(key),
  );
}

export function translation(value: LocalizedText | undefined, language: string): string | undefined {
  if (typeof value === 'string' || value === undefined) return value;
  return Object.hasOwn(value, language) ? value[language] : undefined;
}

/** Plain strings are shared, literal data. Only language maps participate in fallback. */
export function resolveLocalizedValue(
  value: LocalizedText | undefined,
  language: string,
  policy: LocalizationPolicy,
): LocalizedResolution {
  if (typeof value === 'string' || value === undefined) return { value, language: undefined, fallback: false };
  const resolved = languageOrder(language, policy).find((key) => translation(value, key) !== undefined);
  return {
    value: resolved ? translation(value, resolved) : undefined,
    language: resolved,
    fallback: resolved !== language,
  };
}

export interface LocalizedImage {
  src: string | undefined;
  fullSrc: string | undefined;
  language: string | undefined;
  alt: LocalizedResolution;
  caption: LocalizedResolution;
  ariaLabel: LocalizedResolution;
}

/** Select one complete asset variant before resolving its accompanying descriptions. */
export function resolveLocalizedImage(
  image: ImageDefinition,
  language: string,
  policy: LocalizationPolicy,
): LocalizedImage {
  const assetMaps = [image.src, image.fullSrc].filter((value) => value !== undefined && typeof value !== 'string');
  const required = [...assetMaps, ...(!image.decorative && typeof image.alt === 'object' ? [image.alt] : [])];
  const variant = assetMaps.length
    ? languageOrder(language, policy).find((key) => required.every((value) => translation(value, key) !== undefined))
    : undefined;
  const describe = (value: LocalizedText | undefined): LocalizedResolution =>
    assetMaps.length
      ? {
          value: variant ? translation(value, variant) : undefined,
          language: typeof value === 'object' ? variant : undefined,
          fallback: variant !== language,
        }
      : resolveLocalizedValue(value, language, policy);
  return {
    src: assetMaps.length ? (variant ? translation(image.src, variant) : undefined) : translation(image.src, language),
    fullSrc: assetMaps.length
      ? variant
        ? translation(image.fullSrc, variant)
        : undefined
      : translation(image.fullSrc, language),
    language: variant,
    alt: image.decorative ? { value: '', language: undefined, fallback: false } : describe(image.alt),
    caption: describe(image.caption),
    ariaLabel: describe(image.ariaLabel),
  };
}
