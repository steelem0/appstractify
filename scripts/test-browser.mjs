import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve, dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const option = process.argv.indexOf('--framework');
if (option < 0 || !process.argv[option + 1])
  throw new Error(
    'Pass --framework /path/to/reference-checkout to use its installed Playwright. No framework files are changed.',
  );
const require = createRequire(
  join(resolve(process.argv[option + 1]), 'package.json'),
);
const { chromium, expect } = require('@playwright/test');
const prefix = '/appstractify/';
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
};
const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    if (!url.pathname.startsWith(prefix)) {
      response.writeHead(404).end();
      return;
    }
    const relative =
      decodeURIComponent(url.pathname.slice(prefix.length)) || 'index.html';
    const file = resolve(root, relative);
    if (!file.startsWith(root + '/') || relative.startsWith('.')) {
      response.writeHead(404).end();
      return;
    }
    const body = await readFile(file);
    response.writeHead(200, {
      'content-type': mime[extname(file)] ?? 'text/plain',
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const url = origin + prefix;
const browser = await chromium.launch({ headless: true });
const onlyIndex = process.argv.indexOf('--only');
const only = onlyIndex < 0 ? undefined : process.argv[onlyIndex + 1];
const failures = [];
const results = [];
const errors = [];
const consoleErrors = [];
const failedResponses = [];
const externalRequests = [];
const artifacts = join(root, 'test-results');
await mkdir(artifacts, { recursive: true });
async function check(name, test) {
  if (only && !name.includes(only)) return;
  try {
    await test();
    results.push(name);
    console.log('PASS ' + name);
  } catch (error) {
    failures.push({ name, message: error.message });
    console.error('FAIL ' + name + ': ' + error.message);
  }
}
async function pageFor(options = {}, setup) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    colorScheme: 'dark',
    reducedMotion: 'reduce',
    ...options,
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400) failedResponses.push(response.url());
  });
  page.on('request', (request) => {
    if (new URL(request.url()).origin !== origin)
      externalRequests.push(request.url());
  });
  if (setup) await setup(context, page);
  await page.goto(url);
  return { page, context };
}
async function noOverflow(page) {
  const dimensions = await page.evaluate(() => ({
    viewport: innerWidth,
    page: document.documentElement.scrollWidth,
    font: getComputedStyle(document.documentElement).fontSize,
    overflowing: [...document.querySelectorAll('body *')]
      .filter((element) => {
        const rect = element.getBoundingClientRect();
        return (
          rect.right > innerWidth + 1 && !element.closest('pre, [role=tablist]')
        );
      })
      .slice(0, 12)
      .map((element) => ({
        tag: element.tagName,
        class: element.className?.baseVal ?? element.className,
        right: element.getBoundingClientRect().right,
        text: element.textContent?.trim().slice(0, 45),
      })),
  }));
  expect(dimensions.page, JSON.stringify(dimensions)).toBeLessThanOrEqual(
    dimensions.viewport + 1,
  );
}
try {
  await check('original social sharing image export', async () => {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 630 },
      deviceScaleFactor: 1,
    });
    await page.goto(origin + prefix + 'assets/images/social-card.svg');
    await page
      .locator('svg')
      .screenshot({ path: join(root, 'assets/images/social-card.png') });
    const data = await readFile(join(root, 'assets/images/social-card.png'));
    expect([data.readUInt32BE(16), data.readUInt32BE(20)]).toEqual([1200, 630]);
    await page.close();
  });
  await check('desktop, local-only requests and bilingual hero', async () => {
    const { page, context } = await pageFor();
    try {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        /Build applications\.\s*Not boilerplate\./,
      );
      await expect(page.getByRole('main')).toHaveCount(1);
      const hero = page.locator('#hero-demonstration');
      const before = await page.locator('#hero-json').textContent();
      await hero
        .getByRole('button', { name: 'Aperçu en français', exact: true })
        .click();
      await expect(hero.locator('.preview-card-title')).toHaveText(
        'Bonjour, le monde.',
      );
      await expect(hero.locator('[data-preview-content]')).toHaveAttribute(
        'lang',
        'fr',
      );
      await expect(hero.locator('[data-app-name]')).toHaveText(
        'Ma première application',
      );
      expect(await page.locator('#hero-json').textContent()).toBe(before);
      await hero
        .getByRole('button', { name: 'English preview', exact: true })
        .click();
      await expect(hero.locator('.preview-card-title')).toHaveText(
        'Hello, world.',
      );
      await noOverflow(page);
      await page.screenshot({ path: join(artifacts, 'desktop-dark.png') });
    } finally {
      await context.close();
    }
  });
  await check(
    'theme selection, persistence and system preference',
    async () => {
      const { page, context } = await pageFor();
      try {
        await expect(page.locator('html')).toHaveAttribute(
          'data-theme',
          'dark',
        );
        await page
          .getByRole('button', { name: 'Switch to light appearance' })
          .click();
        await expect(page.locator('html')).toHaveAttribute(
          'data-theme',
          'light',
        );
        await page.reload();
        await expect(page.locator('html')).toHaveAttribute(
          'data-theme',
          'light',
        );
        await page.emulateMedia({ colorScheme: 'dark' });
        await expect(page.locator('html')).toHaveAttribute(
          'data-theme',
          'light',
        );
        await page.screenshot({ path: join(artifacts, 'desktop-light.png') });
      } finally {
        await context.close();
      }
      const fresh = await pageFor({ colorScheme: 'light' });
      try {
        await expect(fresh.page.locator('html')).toHaveAttribute(
          'data-theme',
          'light',
        );
        await fresh.page.emulateMedia({ colorScheme: 'dark' });
        await expect(fresh.page.locator('html')).toHaveAttribute(
          'data-theme',
          'dark',
        );
      } finally {
        await fresh.context.close();
      }
    },
  );
  await check('blocked storage keeps appearance controls usable', async () => {
    const { page, context } = await pageFor({}, async (context) =>
      context.addInitScript(() => {
        Storage.prototype.getItem = () => {
          throw new Error('Storage blocked');
        };
        Storage.prototype.setItem = () => {
          throw new Error('Storage blocked');
        };
      }),
    );
    try {
      await page
        .getByRole('button', { name: 'Switch to light appearance' })
        .click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    } finally {
      await context.close();
    }
  });
  await check(
    'component tabs, keyboard selection and informative actions',
    async () => {
      const { page, context } = await pageFor();
      try {
        const tabs = page.getByRole('tab');
        await expect(tabs).toHaveCount(10);
        for (const tab of await tabs.all()) {
          await tab.click();
          await expect(tab).toHaveAttribute('aria-selected', 'true');
          const panel = page.locator(
            '#' + (await tab.getAttribute('aria-controls')),
          );
          await expect(page.getByRole('tabpanel')).toHaveCount(1);
          await expect(panel).toBeVisible();
          JSON.parse(
            await panel.locator('[data-schema="component"]').textContent(),
          );
        }
        await tabs.first().focus();
        await page.keyboard.press('ArrowLeft');
        await expect(tabs.last()).toBeFocused();
        await page.keyboard.press('Home');
        await expect(tabs.first()).toBeFocused();
        await page.keyboard.press('End');
        await expect(tabs.last()).toBeFocused();
        await page
          .getByRole('tabpanel')
          .getByRole('button', { name: /Resources/ })
          .click();
        await expect(page.getByRole('status')).toContainText(
          'Illustration only',
        );
        await page
          .locator('#component-showcase')
          .screenshot({ path: join(artifacts, 'component-showcase.png') });
      } finally {
        await context.close();
      }
    },
  );
  await check(
    'localized image sources, alternatives and captions',
    async () => {
      const { page, context } = await pageFor();
      try {
        const localized = page.locator('#multilingual');
        const code = await page.locator('#localized-image-json').textContent();
        await localized
          .getByRole('button', { name: 'Aperçu en français', exact: true })
          .click();
        await expect(localized.locator('img')).toHaveAttribute(
          'src',
          './examples/content/images/diagram-fr.svg',
        );
        await expect(localized.locator('img')).toHaveAttribute(
          'alt',
          'Trois étapes reliées : définir, composer, déployer.',
        );
        await expect(localized.locator('figcaption')).toHaveText(
          'Une structure. Une langue pour chaque lecteur.',
        );
        await expect(localized.locator('figure')).toHaveAttribute('lang', 'fr');
        expect(await page.locator('#localized-image-json').textContent()).toBe(
          code,
        );
      } finally {
        await context.close();
      }
    },
  );
  await check('clipboard copy and accessible confirmation', async () => {
    const { page, context } = await pageFor({}, async (context) =>
      context.grantPermissions(['clipboard-read', 'clipboard-write'], {
        origin,
      }),
    );
    try {
      await page
        .getByRole('button', { name: 'Copy hero card JSON', exact: true })
        .click();
      await expect(page.getByRole('status')).toContainText(
        'copied to clipboard',
      );
      const text = await page.evaluate(() => navigator.clipboard.readText());
      expect(JSON.parse(text).type).toBe('card');
      await page
        .getByRole('button', {
          name: 'Copy getting-started commands',
          exact: true,
        })
        .click();
      expect(
        await page.evaluate(() => navigator.clipboard.readText()),
      ).toContain(
        'git clone --branch main https://github.com/steelem0/appstractify.git',
      );
    } finally {
      await context.close();
    }
  });
  await check('clipboard fallback selects readable code', async () => {
    const { page, context } = await pageFor();
    try {
      await page.evaluate(() =>
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: { writeText: () => Promise.reject(new Error('Denied')) },
        }),
      );
      await page
        .getByRole('button', { name: 'Copy hero card JSON', exact: true })
        .click();
      await expect(page.getByRole('status')).toContainText(
        'The code is selected',
      );
      expect(await page.evaluate(() => window.getSelection().toString())).toBe(
        await page.locator('#hero-json').textContent(),
      );
      await expect(
        page.locator('pre').filter({ has: page.locator('#hero-json') }),
      ).toBeFocused();
    } finally {
      await context.close();
    }
  });
  await check(
    'mobile navigation, Escape, selection and preview menu focus',
    async () => {
      const { page, context } = await pageFor({
        viewport: { width: 390, height: 844 },
      });
      try {
        const toggle = page.getByRole('button', {
          name: 'Open navigation',
          exact: true,
        });
        await toggle.focus();
        await page.keyboard.press('Enter');
        await expect(page.locator('#navigation-toggle')).toHaveAttribute(
          'aria-expanded',
          'true',
        );
        await expect(
          page.locator('#primary-navigation a').first(),
        ).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(page.locator('#primary-navigation')).toBeHidden();
        await expect(toggle).toBeFocused();
        await toggle.click();
        await page
          .locator('#primary-navigation')
          .getByRole('link', { name: 'Features', exact: true })
          .click();
        await expect(page.locator('#primary-navigation')).toBeHidden();
        await expect(page.locator('#features')).toBeFocused();
        const menu = page.getByRole('button', {
          name: 'Open illustrative app menu',
          exact: true,
        });
        await menu.click();
        await expect(
          page.locator('#illustrative-app-menu a').first(),
        ).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(menu).toBeFocused();
        await page.goto(url);
        await page.screenshot({ path: join(artifacts, 'mobile-dark.png') });
      } finally {
        await context.close();
      }
    },
  );
  await check('navigation focus survives layout changes', async () => {
    const { page, context } = await pageFor();
    try {
      await page
        .locator('#primary-navigation')
        .getByRole('link', { name: 'Documentation', exact: true })
        .focus();
      await page.setViewportSize({ width: 390, height: 844 });
      await expect(page.locator('#navigation-toggle')).toBeFocused();
      await page.setViewportSize({ width: 1440, height: 1000 });
      await expect(page.locator('#primary-navigation a').first()).toBeFocused();
    } finally {
      await context.close();
    }
  });
  await check('skip link and visible keyboard focus', async () => {
    const { page, context } = await pageFor();
    try {
      await page.keyboard.press('Tab');
      await expect(
        page.getByRole('link', { name: 'Skip to content', exact: true }),
      ).toBeFocused();
      await expect(
        page.getByRole('link', { name: 'Skip to content', exact: true }),
      ).toBeInViewport();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('main')).toBeFocused();
      const button = page.getByRole('button', {
        name: 'Copy hero card JSON',
        exact: true,
      });
      await button.focus();
      expect(
        await button.evaluate(
          (element) => getComputedStyle(element).outlineStyle,
        ),
      ).toBe('solid');
    } finally {
      await context.close();
    }
  });
  await check(
    'responsive reflow, text enlargement and reduced motion',
    async () => {
      const { page, context } = await pageFor();
      try {
        for (const width of [320, 390, 768, 1024, 1440, 1920]) {
          await page.setViewportSize({ width, height: 1000 });
          await noOverflow(page);
        }
        await page.setViewportSize({ width: 320, height: 900 });
        await page.evaluate(() => {
          document.documentElement.style.fontSize = '200%';
        });
        await noOverflow(page);
        await page.locator('#navigation-toggle').click();
        await noOverflow(page);
        await page.keyboard.press('Escape');
        for (const tab of await page.getByRole('tab').all()) {
          await tab.click();
          await noOverflow(page);
        }
        expect(
          await page.evaluate(
            () => matchMedia('(prefers-reduced-motion: reduce)').matches,
          ),
        ).toBe(true);
        await page.screenshot({
          path: join(artifacts, 'mobile-large-text.png'),
        });
      } finally {
        await context.close();
      }
    },
  );
  await check(
    'essential content and navigation without JavaScript',
    async () => {
      const { page, context } = await pageFor({
        javaScriptEnabled: false,
        viewport: { width: 390, height: 844 },
      });
      try {
        await expect(page.locator('#primary-navigation')).toBeVisible();
        await expect(page.locator('[data-component-panel]')).toHaveCount(10);
        for (const panel of await page.locator('[data-component-panel]').all())
          await expect(panel).not.toHaveAttribute('hidden');
        await page
          .locator('#primary-navigation')
          .getByRole('link', { name: 'Documentation', exact: true })
          .click();
        await expect(page.locator('#documentation')).toBeInViewport();
        await noOverflow(page);
        await page.evaluate(() => {
          document.documentElement.style.fontSize = '200%';
        });
        await page.setViewportSize({ width: 320, height: 900 });
        await noOverflow(page);
      } finally {
        await context.close();
      }
    },
  );
  await check('light and dark token contrast', async () => {
    const { page, context } = await pageFor();
    try {
      const pairs = [
        ['--text', '--background', 4.5],
        ['--muted', '--background', 4.5],
        ['--text', '--surface', 4.5],
        ['--muted', '--surface', 4.5],
        ['--muted', '--surface-raised', 4.5],
        ['--accent', '--background', 4.5],
        ['--accent', '--accent-soft', 4.5],
        ['--on-accent', '--accent', 4.5],
        ['--code-key', '--surface', 4.5],
        ['--code-string', '--surface', 4.5],
        ['--code-number', '--surface', 4.5],
        ['--green', '--surface', 4.5],
        ['--focus', '--background', 3],
        ['--control-border', '--surface', 3],
      ];
      for (const theme of ['dark', 'light']) {
        await page.evaluate((theme) => {
          document.documentElement.dataset.theme = theme;
        }, theme);
        const values = await page.evaluate((pairs) => {
          const style = getComputedStyle(document.documentElement);
          function luminance(token) {
            const hex = style.getPropertyValue(token).trim().slice(1);
            const channels =
              hex.length === 3
                ? [...hex].map((value) => parseInt(value + value, 16))
                : [0, 2, 4].map((index) =>
                    parseInt(hex.slice(index, index + 2), 16),
                  );
            const rgb = channels.map((value) => {
              const c = value / 255;
              return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
            });
            return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
          }
          return pairs.map(([foreground, background, minimum]) => {
            const a = luminance(foreground),
              b = luminance(background);
            return {
              foreground,
              background,
              minimum,
              ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
            };
          });
        }, pairs);
        for (const value of values)
          expect(
            value.ratio,
            theme + ': ' + JSON.stringify(value),
          ).toBeGreaterThanOrEqual(value.minimum);
      }
    } finally {
      await context.close();
    }
  });
  await check(
    'no console errors, third-party requests or missing static assets',
    async () => {
      expect(errors).toEqual([]);
      expect(consoleErrors).toEqual([]);
      expect(failedResponses).toEqual([]);
      expect(externalRequests).toEqual([]);
      for (const path of [
        'index.html',
        'css/tokens.css',
        'css/styles.css',
        'css/responsive.css',
        'js/theme.js',
        'js/main.js',
        'js/component-preview.js',
        'favicon.svg',
        'assets/images/social-card.png',
        'examples/content/images/diagram-en.svg',
        'examples/content/images/diagram-fr.svg',
      ]) {
        const response = await fetch(url + path);
        expect(response.status, path).toBe(200);
      }
      expect((await fetch(origin + prefix + 'missing-page')).status).toBe(404);
    },
  );
} finally {
  await browser.close();
  await new Promise((done) => server.close(done));
}
console.log(
  JSON.stringify(
    {
      passed: results.length,
      failures,
      browserErrors: errors,
      consoleErrors,
      failedResponses,
      externalRequests,
      basePath: prefix,
    },
    null,
    2,
  ),
);
if (failures.length) process.exitCode = 1;
