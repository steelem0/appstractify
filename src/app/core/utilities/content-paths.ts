const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const sectionPathPattern = /^\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/;

export function isSectionSlug(value: string): boolean {
  return slugPattern.test(value);
}

export function isSectionPath(value: string): boolean {
  return sectionPathPattern.test(value);
}

export function sectionPath(slug: string, parent = ''): string {
  if (!isSectionSlug(slug) || (parent !== '' && !isSectionPath(parent))) {
    throw new Error(`Invalid section slug or parent: ${slug}`);
  }
  return `${parent}/${slug}`;
}

export function sectionFile(path: string): string {
  if (!isSectionPath(path)) throw new Error(`Invalid section path: ${path}`);
  return `assets/content/sections${path}.json`;
}

export function titleFromSlug(slug: string): string {
  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function contentImagePath(src: string): string | undefined {
  if (!/^images\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:avif|gif|jpe?g|png|svg|webp)$/.test(src)) {
    return undefined;
  }
  return `assets/content/${src}`;
}

export function externalUrl(target: string): string | undefined {
  if (
    target.trim() !== target ||
    Array.from(target).some(
      (character) => character.charCodeAt(0) <= 32 || character.charCodeAt(0) === 127 || character === '\\',
    )
  )
    return undefined;
  try {
    const url = new URL(target);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}
