import { readFile, stat } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { isDeepStrictEqual } from 'node:util';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const frameworkOption = process.argv.indexOf('--framework');
const framework =
  frameworkOption < 0 ? undefined : resolve(process.argv[frameworkOption + 1]);
const source = await readFile(join(root, 'index.html'), 'utf8');
const failures = [];
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};
const decode = (text) =>
  text.replace(
    /&(?:quot|amp|lt|gt|#39|#x27);/g,
    (entity) =>
      ({
        '&quot;': '"',
        '&amp;': '&',
        '&lt;': '<',
        '&gt;': '>',
        '&#39;': "'",
        '&#x27;': "'",
      })[entity],
  );
const attributes = (tag) =>
  Object.fromEntries(
    [...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((match) => [
      match[1],
      decode(match[2]),
    ]),
  );
const ids = [...source.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
assert(ids.length === new Set(ids).size, 'Duplicate HTML ids.');
assert(
  (source.match(/<h1\b/g) ?? []).length === 1,
  'The website must have one main heading.',
);
assert(
  (source.match(/<main\b/g) ?? []).length === 1,
  'The website must have one main landmark.',
);
assert(source.includes('<html lang="en">'), 'Missing document language.');
for (const id of [
  'overview',
  'features',
  'how-it-works',
  'component-showcase',
  'multilingual',
  'accessibility',
  'education',
  'getting-started',
  'documentation',
  'technology',
  'roadmap',
  'open-source',
  'creator',
  'main-content',
])
  assert(ids.includes(id), 'Missing section: ' + id);
for (const tag of source.matchAll(/<img\b[^>]*>/g))
  assert(/\balt="[^"]*"/.test(tag[0]), 'Image without alternative text.');
for (const tag of source.matchAll(/<svg\b[^>]*>/g))
  assert(
    tag[0].includes('aria-hidden="true"'),
    'Inline decorative icon lacks aria-hidden.',
  );

let internal = 0;
const documentation = new Set();
for (const tag of source.matchAll(/<(?:a|link|script|img|meta)\b[^>]*>/g)) {
  const attrs = attributes(tag[0]);
  const path =
    attrs.href ??
    attrs.src ??
    (attrs.property === 'og:image' || attrs.name === 'twitter:image'
      ? attrs.content
      : undefined);
  if (!path) continue;
  assert(
    !path.startsWith('/'),
    'Root-relative URL breaks repository Pages: ' + path,
  );
  if (/^https?:/.test(path)) {
    const url = new URL(path);
    assert(
      url.protocol === 'https:',
      'Public website links must use HTTPS: ' + path,
    );
    if (
      url.hostname === 'github.com' &&
      url.pathname.startsWith('/steelem0/appstractify/blob/main/')
    )
      documentation.add(
        decodeURIComponent(url.pathname.split('/blob/main/')[1]),
      );
    assert(
      !/^example\.(?:com|org)$/.test(url.hostname),
      'An illustrative URL became a live website link.',
    );
    continue;
  }
  if (path.startsWith('#')) {
    assert(ids.includes(path.slice(1)), 'Broken section link: ' + path);
    internal++;
    continue;
  }
  const file = resolve(root, path.split(/[?#]/)[0]);
  assert(
    file.startsWith(root + '/'),
    'Local link escapes the website: ' + path,
  );
  try {
    assert((await stat(file)).isFile(), 'Local asset is not a file: ' + path);
  } catch {
    failures.push('Missing local asset: ' + path);
  }
  internal++;
}
for (const match of source.matchAll(/<[a-z][^>]*>/g)) {
  const attrs = attributes(match[0]);
  for (const key of ['aria-controls', 'aria-labelledby', 'data-copy-target'])
    if (attrs[key])
      for (const id of attrs[key].split(/\s+/))
        assert(ids.includes(id), 'Missing target for ' + key + ': ' + id);
}
const snippets = [];
for (const match of source.matchAll(
  /<(code|script)\b([^>]*)>([\s\S]*?)<\/\1>/g,
)) {
  const attrs = attributes(match[2]);
  if (!attrs['data-schema']) continue;
  try {
    snippets.push({
      id: attrs.id,
      kind: attrs['data-schema'],
      value: JSON.parse(decode(match[3])),
    });
  } catch (error) {
    failures.push('Invalid JSON in ' + attrs.id + ': ' + error.message);
  }
}
assert(
  snippets.length === 14,
  'Unexpected number of JSON examples: ' + snippets.length,
);
for (const code of snippets)
  assert(
    !JSON.stringify(code.value).includes('{{'),
    'Deprecated localization syntax in ' + code.id,
  );
const app = JSON.parse(
  await readFile(join(root, 'examples/content/app.json'), 'utf8'),
);
const routeSet = new Set();
const sections = [];
async function visit(slugs, parent = '') {
  for (const slug of slugs) {
    const path = parent + '/' + slug;
    routeSet.add(path);
    const value = JSON.parse(
      await readFile(
        join(root, 'examples/content/sections', path.slice(1) + '.json'),
        'utf8',
      ),
    );
    sections.push({ path, value });
    await visit(value.sections ?? [], path);
  }
}
await visit(app.sections);
assert(
  isDeepStrictEqual(
    snippets.find((snippet) => snippet.id === 'preview-application')?.value,
    app,
  ),
  'Preview application configuration differs from the complete fixture.',
);
const home = sections.find((section) => section.path === '/home')?.value;
const exampleIds = [
  'heading',
  'paragraph',
  'formatted',
  'card',
  'container',
  'button',
  'link',
  'image',
  'divider',
  'section-menu',
];
for (const [index, id] of exampleIds.entries())
  assert(
    isDeepStrictEqual(
      snippets.find((snippet) => snippet.id === 'json-' + id)?.value,
      home?.components[index],
    ),
    'Showcase example differs from the complete fixture: ' + id,
  );
assert(
  isDeepStrictEqual(
    snippets.find((snippet) => snippet.id === 'hero-json')?.value,
    home?.components[3],
  ),
  'Hero example differs from its fixture card.',
);
assert(
  isDeepStrictEqual(
    snippets.find((snippet) => snippet.id === 'localized-image-json')?.value,
    home?.components[7],
  ),
  'Localized image differs from its fixture definition.',
);
async function references(value, location) {
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++)
      await references(value[i], `${location}[${i}]`);
    return;
  }
  if (!value || typeof value !== 'object') return;
  if (value.type === 'navigate')
    assert(
      typeof value.target === 'string' && routeSet.has(value.target),
      'Broken application route: ' + location,
    );
  for (const key of ['src', 'fullSrc', 'image', 'logo']) {
    const field = value[key];
    if (!field) continue;
    for (const asset of typeof field === 'string'
      ? [field]
      : Object.values(field)) {
      assert(
        typeof asset === 'string' &&
          /^images\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:svg|png|jpe?g|webp|gif|avif)$/.test(
            asset,
          ),
        'Invalid image path: ' + location,
      );
      try {
        await stat(join(root, 'examples/content', asset));
      } catch {
        failures.push('Missing example asset: ' + asset);
      }
    }
  }
  for (const [key, child] of Object.entries(value))
    await references(child, location + '.' + key);
}
for (const snippet of snippets) await references(snippet.value, snippet.id);
for (const section of sections) await references(section.value, section.path);

let contractChecks = 0;
if (framework) {
  const require = createRequire(join(framework, 'package.json'));
  const Ajv = require('ajv');
  await import(
    pathToFileURL(join(framework, 'scripts/register-typescript.mts')).href
  );
  const { externalUrl } = await import(
    pathToFileURL(join(framework, 'src/app/core/utilities/content-paths.ts'))
      .href
  );
  const { inspectLocalizedContent } = await import(
    pathToFileURL(
      join(framework, 'src/app/core/utilities/localized-content.ts'),
    ).href
  );
  const schema = async (name) =>
    JSON.parse(
      await readFile(
        join(framework, 'src/assets/content/schemas', name + '.schema.json'),
        'utf8',
      ),
    );
  const ajv = new Ajv({ strict: true, allErrors: true, ownProperties: true });
  ajv.addFormat('external-url', (value) => externalUrl(value) !== undefined);
  ajv.addSchema(await schema('localization'));
  ajv.addSchema(await schema('components'));
  const validators = {
    app: ajv.compile(await schema('app')),
    section: ajv.compile(await schema('section')),
  };
  const registry = await readFile(
    join(framework, 'src/app/components/register-components.ts'),
    'utf8',
  );
  const types = [
    ...registry.matchAll(/registry\.register\(\{\s*type:\s*'([^']+)'/g),
  ].map((match) => match[1]);
  for (const type of types)
    validators[type] = ajv.compile({
      $ref: `urn:appstractify:components#/definitions/${type}`,
    });
  const covered = new Set();
  function check(value, kind, location) {
    const type = kind === 'component' ? value.type : kind;
    const validator = validators[type];
    assert(Boolean(validator), 'Unregistered example type: ' + type);
    if (validator) {
      assert(
        validator(value),
        `Schema mismatch in ${location}: ${ajv.errorsText(validator.errors)}`,
      );
      contractChecks++;
    }
    for (const issue of inspectLocalizedContent(value, app, location).issues)
      failures.push(
        `${location}.${issue.path}: ${issue.code} ${issue.message}`,
      );
    if (kind === 'component') {
      covered.add(type);
      for (const [index, child] of (value.children ?? []).entries())
        check(child, 'component', `${location}.children[${index}]`);
    }
    if (kind === 'section')
      for (const [index, child] of (value.components ?? []).entries())
        check(child, 'component', `${location}.components[${index}]`);
  }
  for (const snippet of snippets)
    check(snippet.value, snippet.kind, snippet.id);
  check(app, 'app', 'examples/content/app.json');
  for (const section of sections) check(section.value, 'section', section.path);
  for (const type of types)
    assert(
      covered.has(type),
      'Registered component missing from the showcase: ' + type,
    );
  for (const path of documentation)
    try {
      await stat(join(framework, path));
    } catch {
      failures.push(
        'Documentation path does not exist on the reference checkout: ' + path,
      );
    }
  const pkg = JSON.parse(
    await readFile(join(framework, 'package.json'), 'utf8'),
  );
  assert(
    pkg.scripts.start === 'ng serve' &&
      pkg.scripts.build === 'ng build' &&
      Boolean(pkg.scripts['docs:check']),
    'Documented framework commands need review.',
  );
  assert(
    pkg.engines.node === '^24.15.0 || >=26.0.0',
    'Documented Node requirements need review.',
  );
  const license = await readFile(join(framework, 'LICENSE'), 'utf8');
  assert(
    license.startsWith('MIT License') && license.includes('2026 Marcy Steele'),
    'License or copyright needs review.',
  );
}
const workflow = await readFile(
  join(root, '.github/workflows/static.yml'),
  'utf8',
);
assert(
  /branches:\s*\[\s*(?:"website"|'website'|website)\s*\]/.test(workflow) &&
    workflow.includes('ref: website'),
  'Pages must publish the website branch.',
);
assert(
  workflow.includes("path: '.'") &&
    workflow.includes('actions/deploy-pages@v5'),
  'Pages must preserve the verified static-root upload/deployment.',
);
for (const file of ['js/theme.js', 'js/main.js', 'js/component-preview.js']) {
  const text = await readFile(join(root, file), 'utf8');
  assert(
    !/\beval\s*\(|innerHTML\s*=|https?:\/\//.test(text),
    'Unexpected executable markup or network dependency in ' + file,
  );
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else
  console.log(
    JSON.stringify(
      {
        result: 'passed',
        jsonExamples: snippets.length,
        contractChecks,
        internalLinksAndAssets: internal,
        documentationPaths: documentation.size,
        exampleRoutes: routeSet.size,
        frameworkValidation: Boolean(framework),
      },
      null,
      2,
    ),
  );
