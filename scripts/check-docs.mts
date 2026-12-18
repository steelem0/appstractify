import { readFile, readdir, stat } from 'node:fs/promises';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import Ajv from 'ajv';
import type { AnySchema, ValidateFunction } from 'ajv';

import type { ApplicationConfig } from '../src/app/core/models/application.model.ts';
import type { SectionDefinition } from '../src/app/core/models/section.model.ts';
import { contentImagePath, externalUrl, isSectionSlug } from '../src/app/core/utilities/content-paths.ts';
import { UI_MESSAGE_KEYS } from '../src/app/core/models/localization.model.ts';
import type { LocalizationPolicy, LocalizedText } from '../src/app/core/models/localization.model.ts';
import { inspectLocalizedContent } from '../src/app/core/utilities/localized-content.ts';
import { resolveLocalizedValue } from '../src/app/core/utilities/localized-value.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docs = join(root, 'docs');
const errors: string[] = [];
const counts = {
  pages: 0,
  examples: 0,
  expectedFailures: 0,
  apps: 0,
  sections: 0,
  assets: 0,
  links: 0,
  localizationCases: 0,
};
const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const label = (file: string): string => relative(root, file);
async function json(file: string): Promise<unknown> {
  return JSON.parse(await readFile(file, 'utf8'));
}
async function files(directory: string): Promise<string[]> {
  const result: string[] = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) result.push(...(await files(path)));
    else result.push(path);
  }
  return result.sort();
}
async function exists(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}
async function schema(name: string): Promise<AnySchema> {
  const value = await json(join(root, 'src/assets/content/schemas', name + '.schema.json'));
  if (!record(value)) throw new Error('Invalid bundled schema: ' + name);
  return value;
}
const componentSchema = await schema('components');
const ajv = new Ajv({ strict: true, allErrors: true, ownProperties: true });
ajv.addFormat('external-url', (value: string) => externalUrl(value) !== undefined);
ajv.addSchema(await schema('localization'));
ajv.addSchema(componentSchema);
const appValidator = ajv.compile<ApplicationConfig>(await schema('app'));
const sectionValidator = ajv.compile<SectionDefinition>(await schema('section'));
const registrySource = await readFile(join(root, 'src/app/components/register-components.ts'), 'utf8');
const types = Array.from(registrySource.matchAll(/registry\.register\(\{\s*type:\s*'([^']+)'/g), (match) => match[1]);
if (!types.length || types.length !== (registrySource.match(/registry\.register\(/g) ?? []).length)
  throw new Error(
    'Cannot determine all component registrations. Update the documentation checker for the registry syntax.',
  );
const validators = new Map(
  types.map((type) => [type, ajv.compile({ $ref: `urn:appstractify:components#/definitions/${type}` })]),
);
const actions = ajv.compile({ $ref: 'urn:appstractify:components#/definitions/action' });
const sentence = ajv.compile({ $ref: 'urn:appstractify:components#/definitions/sentence' });
const fragment = ajv.compile({ $ref: 'urn:appstractify:components#/definitions/fragment' });
function check<T>(validator: ValidateFunction<T>, value: unknown, location: string, issues: string[]): value is T {
  if (validator(value)) return true;
  for (const error of validator.errors ?? []) issues.push(`${location}${error.instancePath}: ${error.message}`);
  return false;
}
function localizations(
  value: unknown,
  location: string,
  issues: string[],
  policy: LocalizationPolicy = { languages: ['en', 'fr'], defaultLanguage: 'en' },
): void {
  for (const issue of inspectLocalizedContent(value, policy, location).issues)
    issues.push(`${location}.${issue.path}: ${issue.severity} [${issue.code}] ${issue.message}`);
}
function component(value: unknown, location: string, issues: string[]): void {
  if (!record(value) || typeof value['type'] !== 'string') {
    issues.push(location + ': missing component type');
    return;
  }
  const validator = validators.get(value['type']);
  if (!validator) {
    issues.push(location + ': unregistered component type');
    return;
  }
  if (!check(validator, value, location, issues)) return;
  if (Array.isArray(value['children'])) components(value['children'], location + '.children', issues);
}
function components(values: readonly unknown[], location: string, issues: string[]): void {
  const identities = new Set<string>();
  values.forEach((value, index) => {
    if (record(value) && typeof value['id'] === 'string') {
      if (identities.has(value['id'])) issues.push(`${location}[${index}].id: duplicate sibling identity`);
      identities.add(value['id']);
    }
    component(value, `${location}[${index}]`, issues);
  });
}
function application(value: unknown, location: string, issues: string[]): value is ApplicationConfig {
  if (!check(appValidator, value, location, issues)) return false;
  if (!value.languages.includes(value.defaultLanguage))
    issues.push(location + '.defaultLanguage: must be present in languages');
  if (new Set(value.sections).size !== value.sections.length) issues.push(location + '.sections: duplicate reference');
  return true;
}
function section(value: unknown, location: string, issues: string[]): value is SectionDefinition {
  if (!check(sectionValidator, value, location, issues)) return false;
  if (value.sections && new Set(value.sections).size !== value.sections.length)
    issues.push(location + '.sections: duplicate reference');
  components(value.components ?? [], location + '.components', issues);
  return true;
}
interface ExampleApp {
  directory: string;
  routes: Set<string>;
  values: unknown[];
  issues: string[];
  policy: LocalizationPolicy;
}
async function loadApplication(directory: string): Promise<ExampleApp> {
  const result: ExampleApp = {
    directory,
    routes: new Set(),
    values: [],
    issues: [],
    policy: { languages: ['en', 'fr'], defaultLanguage: 'en' },
  };
  const appFile = join(directory, 'app.json');
  let value: unknown;
  try {
    value = await json(appFile);
  } catch {
    result.issues.push(label(appFile) + ': missing or invalid JSON');
    return result;
  }
  result.values.push(value);
  if (!application(value, label(appFile), result.issues)) return result;
  result.policy = { languages: value.languages, defaultLanguage: value.defaultLanguage };
  localizations(value, label(appFile), result.issues, result.policy);
  async function visit(slugs: readonly string[], parent = ''): Promise<void> {
    for (const slug of slugs) {
      if (!isSectionSlug(slug)) continue;
      const path = parent + '/' + slug;
      if (result.routes.has(path)) continue;
      result.routes.add(path);
      const file = join(directory, 'sections', path.slice(1) + '.json');
      let value: unknown;
      try {
        value = await json(file);
      } catch {
        result.issues.push(label(file) + ': missing or invalid section file');
        continue;
      }
      counts.sections++;
      result.values.push(value);
      localizations(value, label(file), result.issues, result.policy);
      if (section(value, label(file), result.issues)) await visit(value.sections ?? [], path);
    }
  }
  await visit(value.sections);
  counts.apps++;
  return result;
}
async function references(value: unknown, app: ExampleApp, location: string, issues: string[]): Promise<void> {
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) await references(value[i], app, `${location}[${i}]`, issues);
    return;
  }
  if (!record(value)) return;
  if (value['type'] === 'navigate' && typeof value['target'] === 'string' && !app.routes.has(value['target']))
    issues.push(location + '.target: missing destination');
  if (value['type'] === 'external' && typeof value['target'] === 'string' && !externalUrl(value['target']))
    issues.push(location + '.target: unsafe external URL');
  for (const key of ['src', 'fullSrc', 'image', 'logo']) {
    const path = value[key];
    const variants =
      typeof path === 'string'
        ? [[key, path]]
        : record(path)
          ? Object.entries(path).map(([language, asset]) => [key + '.' + language, asset])
          : [];
    for (const [property, asset] of variants)
      if (typeof asset === 'string' && contentImagePath(asset)) {
        counts.assets++;
        if (!(await exists(join(app.directory, asset))))
          issues.push(`${location}.${property}: missing local asset ${asset}`);
      }
  }
  for (const [key, child] of Object.entries(value)) await references(child, app, `${location}.${key}`, issues);
}
const allDocsFiles = await files(docs);
const appDirectories = allDocsFiles
  .filter((file) => file.endsWith('/app.json') && file.includes('/examples/'))
  .map(dirname);
const applications = await Promise.all([...appDirectories, join(root, 'src/assets/content')].map(loadApplication));
for (const app of applications) {
  for (const value of app.values) await references(value, app, label(app.directory), app.issues);
  errors.push(...app.issues);
}
const defaultApp = applications.find((app) => app.directory === join(docs, 'examples/complete-app'));
if (!defaultApp) throw new Error('Missing complete-app tutorial context.');
const markdown = [
  ...allDocsFiles.filter((file) => extname(file) === '.md'),
  join(root, 'README.md'),
  join(root, 'AGENTS.md'),
];
const pages = new Map(await Promise.all(markdown.map(async (file) => [file, await readFile(file, 'utf8')] as const)));
for (const [file, source] of pages) {
  counts.pages++;
  for (const fence of source.matchAll(/^```json([^\n]*)\n([\s\S]*?)^```\s*$/gm)) {
    counts.examples++;
    const metadata = fence[1].trim();
    const location = label(file) + ':' + (source.slice(0, fence.index).match(/\n/g) ?? []).length;
    if (metadata === 'invalid-json') {
      try {
        JSON.parse(fence[2]);
        errors.push(location + ': expected invalid JSON syntax');
      } catch {
        counts.expectedFailures++;
      }
      continue;
    }
    let value: unknown;
    try {
      value = JSON.parse(fence[2]);
    } catch {
      errors.push(location + ': example is not valid JSON');
      continue;
    }
    if (metadata.startsWith('file=')) {
      const target = resolve(docs, metadata.slice(5));
      if (!target.startsWith(docs + '/')) {
        errors.push(location + ': example escapes docs directory');
        continue;
      }
      try {
        if (!isDeepStrictEqual(value, await json(target)))
          errors.push(location + ': example differs from fixture ' + label(target));
      } catch {
        errors.push(location + ': missing JSON fixture ' + label(target));
      }
      continue;
    }
    const [exampleKind, contextOption] = metadata.split(/\s+/);
    const contextName = contextOption?.startsWith('context=') ? contextOption.slice(8) : undefined;
    const context = contextName
      ? applications.find(
          (app) =>
            app.directory ===
            (contextName === 'demo' ? join(root, 'src/assets/content') : join(docs, 'examples', contextName)),
        )
      : defaultApp;
    if (!context) {
      errors.push(location + ': unknown example context');
      continue;
    }
    const invalid = exampleKind.startsWith('invalid-');
    const kind = invalid ? exampleKind.slice(8) : exampleKind;
    const issues: string[] = [];
    if (kind === 'app') application(value, location, issues);
    else if (kind === 'section') section(value, location, issues);
    else if (kind === 'component' || kind === 'localization' || kind === 'target') component(value, location, issues);
    else if (kind === 'components') {
      if (Array.isArray(value)) components(value, location, issues);
      else issues.push(location + ': expected a component array');
    } else if (kind === 'action') check(actions, value, location, issues);
    else if (kind === 'sentence') check(sentence, value, location, issues);
    else if (kind === 'fragment') check(fragment, value, location, issues);
    else if (kind !== 'data') errors.push(location + ': unknown or missing JSON example kind ' + metadata);
    if ((kind === 'app' || kind === 'section') && record(value) && Array.isArray(value['sections'])) {
      const parent = kind === 'app' ? '' : '/collection';
      for (const slug of value['sections']) {
        if (typeof slug === 'string' && !context.routes.has(parent + '/' + slug))
          issues.push(location + '.sections: missing destination ' + parent + '/' + slug);
      }
    }
    if (kind !== 'data') {
      localizations(
        value,
        location,
        issues,
        kind === 'app' && application(value, location, []) ? value : context.policy,
      );
      await references(value, context, location, issues);
    }
    if (invalid) {
      if (!issues.length) errors.push(location + ': expected this example to fail validation');
      else counts.expectedFailures++;
    } else errors.push(...issues);
  }
}
function withoutFences(source: string): string {
  return source.replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, '');
}
function anchors(source: string): Set<string> {
  const result = new Set<string>();
  const duplicates = new Map<string, number>();
  for (const match of withoutFences(source).matchAll(/^#{1,6}\s+(.+)$/gm)) {
    const base = match[1]
      .replace(/<[^>]+>/g, '')
      .replace(/[`*_]/g, '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, '')
      .replace(/\s/g, '-');
    const count = duplicates.get(base) ?? 0;
    duplicates.set(base, count + 1);
    result.add(base + (count ? '-' + count : ''));
  }
  return result;
}
for (const [file, source] of pages) {
  for (const match of withoutFences(source).matchAll(/!?\[[^\]]*\]\(([^\s)]+)(?:\s+"[^"]*")?\)/g)) {
    const href = match[1];
    if (/^(?:https?:|mailto:)/.test(href)) continue;
    counts.links++;
    const [path, hash] = href.split('#');
    const target = path ? resolve(dirname(file), decodeURIComponent(path)) : file;
    if (!target.startsWith(root + '/') || !(await exists(target))) {
      errors.push(label(file) + ': broken internal link ' + href);
      continue;
    }
    if (hash && extname(target) === '.md') {
      const text = pages.get(target) ?? (await readFile(target, 'utf8'));
      if (!anchors(text).has(decodeURIComponent(hash))) errors.push(label(file) + ': missing heading in ' + href);
    }
  }
}
const definitions =
  record(componentSchema) && record(componentSchema['definitions']) ? componentSchema['definitions'] : {};
async function propertyCoverage(file: string, schema: unknown, heading = '## Property reference\n'): Promise<void> {
  if (!record(schema) || !record(schema['properties'])) throw new Error('Missing property schema for ' + file);
  const text = await readFile(file, 'utf8');
  const table = text.split(heading)[1]?.split('\n## ')[0] ?? '';
  const documented = new Set(Array.from(table.matchAll(/^\| `([^`]+)` \|/gm), (match) => match[1]));
  for (const key of Object.keys(schema['properties']))
    if (!documented.has(key)) errors.push(label(file) + ': undocumented property ' + key);
  for (const key of documented)
    if (!(key in schema['properties'])) errors.push(label(file) + ': unsupported documented property ' + key);
}
for (const type of types) {
  const file = join(docs, 'components', type + '.md');
  if (!(await exists(file))) errors.push('Missing registered component guide: ' + type);
  else await propertyCoverage(file, definitions[type]);
}
await propertyCoverage(join(docs, 'reference/application-properties.md'), await schema('app'));
await propertyCoverage(join(docs, 'reference/section-properties.md'), await schema('section'));
await propertyCoverage(join(docs, 'reference/formatting-reference.md'), definitions['fragment']);
await propertyCoverage(
  join(docs, 'reference/formatting-reference.md'),
  definitions['sentence'],
  '## Sentence property reference\n',
);
const actionSchema = definitions['action'];
if (!record(actionSchema) || !Array.isArray(actionSchema['oneOf']))
  throw new Error('Missing discriminated action schema.');
const actionDefinitions = new Map<string, unknown>();
for (const branch of actionSchema['oneOf']) {
  if (!record(branch) || typeof branch['$ref'] !== 'string') throw new Error('Invalid action schema branch.');
  const definition = definitions[branch['$ref'].split('/').pop() ?? ''];
  if (
    !record(definition) ||
    !record(definition['properties']) ||
    !record(definition['properties']['type']) ||
    typeof definition['properties']['type']['const'] !== 'string'
  )
    throw new Error('Invalid action discriminator.');
  actionDefinitions.set(definition['properties']['type']['const'], definition);
}
const actionSource = await readFile(join(root, 'src/app/core/services/action-handler.service.ts'), 'utf8');
const registeredActions = Array.from(actionSource.matchAll(/this\.register\('([^']+)'/g), (match) => match[1]);
if (!registeredActions.length || registeredActions.length !== (actionSource.match(/this\.register\(/g) ?? []).length)
  throw new Error('Cannot determine all action registrations.');
for (const type of registeredActions)
  if (!actionDefinitions.has(type)) errors.push('Registered action missing from schema: ' + type);
for (const [type, definition] of actionDefinitions) {
  if (!registeredActions.includes(type)) errors.push('Action schema has no handler: ' + type);
  const file = join(docs, 'reference/actions', type + '.md');
  if (!(await exists(file))) errors.push('Missing action guide: ' + type);
  else await propertyCoverage(file, definition);
}
const uiReference = await readFile(join(docs, 'reference/localization-properties.md'), 'utf8');
const configSchema = await schema('app');
if (
  !record(configSchema) ||
  !record(configSchema['properties']) ||
  !record(configSchema['properties']['ui']) ||
  !record(configSchema['properties']['ui']['properties'])
)
  throw new Error('Missing UI schema.');
const uiProperties = configSchema['properties']['ui']['properties'];
for (const key of UI_MESSAGE_KEYS) {
  if (!(key in uiProperties)) errors.push('UI model key missing from schema: ' + key);
  if (!uiReference.includes('`' + key + '`')) errors.push('Undocumented UI translation: ' + key);
}
for (const key of Object.keys(uiProperties))
  if (!UI_MESSAGE_KEYS.some((known) => known === key)) errors.push('UI schema key missing from model: ' + key);
const manifest = await json(join(root, 'node_modules/ionicons/dist/ionicons.json'));
const iconPage = await readFile(join(docs, 'reference/supported-icons.md'), 'utf8');
if (!record(manifest) || !Array.isArray(manifest['icons'])) throw new Error('Missing installed icon manifest.');
for (const value of manifest['icons'])
  if (record(value) && typeof value['name'] === 'string' && !iconPage.includes('`' + value['name'] + '`'))
    errors.push('Undocumented installed icon: ' + value['name']);
const cases: unknown = await json(join(docs, 'examples/localization-cases.json'));
if (!Array.isArray(cases)) throw new Error('Invalid localization cases.');
const textValue = ajv.compile<LocalizedText>({ $ref: 'urn:appstractify:localization#/definitions/textPart' });
for (const value of cases) {
  if (
    !record(value) ||
    !textValue(value['value']) ||
    typeof value['language'] !== 'string' ||
    !Array.isArray(value['languages']) ||
    !value['languages'].every((entry: unknown) => typeof entry === 'string') ||
    typeof value['defaultLanguage'] !== 'string'
  )
    throw new Error('Invalid localization case.');
  const result = resolveLocalizedValue(value['value'], value['language'], {
    languages: value['languages'],
    defaultLanguage: value['defaultLanguage'],
  });
  counts.localizationCases++;
  if ((result.value ?? null) !== value['expected'] || (result.language ?? null) !== value['expectedLanguage'])
    errors.push('Localization case failed: ' + String(value['name']));
}
if (errors.length) {
  for (const error of errors) console.error(error);
  console.error(`Documentation checks failed: ${errors.length} issue(s).`);
  process.exitCode = 1;
} else
  console.log(
    'Documentation checks passed. ' +
      JSON.stringify({
        ...counts,
        components: types.length,
        actions: actionDefinitions.size,
      }),
  );
