import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const examples = resolve('docs/examples');
const activePage = (page: Page) => page.locator('app-section-renderer.ion-page:not(.ion-page-hidden)');

async function fixture(page: Page, name: string): Promise<void> {
  const directory = join(examples, name);
  await page.route('**/assets/content/**', async (route) => {
    const asset = new URL(route.request().url()).pathname.split('/assets/content/')[1];
    const file = resolve(directory, asset);
    if (!file.startsWith(directory + '/')) throw new Error('Fixture path escaped its directory.');
    try {
      const body = await readFile(file);
      await route.fulfill({
        body: route.request().method() === 'HEAD' ? '' : body,
        contentType: file.endsWith('.json') ? 'application/json' : 'image/svg+xml',
      });
    } catch {
      await route.fulfill({ status: 404, body: '' });
    }
  });
}

function recordExternalOpening(): void {
  window.open = (url) => {
    document.documentElement.setAttribute('data-opened-url', String(url));
    return null;
  };
}

test('switches diagram variants and full sources, closing a viewer on language change', async ({ page }) => {
  await page.goto('/solar-system');
  const image = activePage(page).locator('app-image img');
  await expect(image).toHaveAttribute('src', 'assets/content/images/en/solar-system.svg');
  await page.getByRole('button', { name: 'Français', exact: true }).click();
  await expect(image).toHaveAttribute('src', 'assets/content/images/fr/solar-system.svg');
  await expect(image).toHaveAttribute('alt', /^Le Soleil/);
  await expect(image).toHaveAttribute('lang', 'fr');
  await expect(activePage(page).locator('figcaption')).toContainText('diagramme original');
  await activePage(page).locator('.image-trigger').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('img')).toHaveAttribute('src', 'assets/content/images/solar-system-full-fr.svg');
  // Simulate a programmatic locale change while the dialog's modal focus trap is active.
  await page.evaluate(() => document.querySelector<HTMLElement>('.language-switch ion-button[lang="en"]')?.click());
  await expect(dialog).not.toBeVisible();
  await expect(image).toHaveAttribute('src', 'assets/content/images/en/solar-system.svg');
  await expect(page).toHaveURL('/solar-system');
  await activePage(page).locator('.image-trigger').click();
  await expect(dialog.locator('img')).toHaveAttribute('src', 'assets/content/images/solar-system-full-en.svg');
  await page.keyboard.press('Escape');
  await expect(page.locator('.diagnostics')).toHaveCount(0);
});

test('changes external button and inline destinations at activation without changing internal routes', async ({
  page,
}) => {
  await page.addInitScript(recordExternalOpening);
  await page.goto('/resources');
  const button = activePage(page).locator('app-button ion-button');
  const link = activePage(page).locator('app-paragraph a');
  await expect(link).toHaveAttribute('href', 'https://www.canada.ca/en.html');
  await expect(link).toHaveAttribute('hreflang', 'en');
  await button.click();
  await expect(page.locator('html')).toHaveAttribute('data-opened-url', 'https://www.canada.ca/en.html');
  await page.getByRole('button', { name: 'Français', exact: true }).click();
  await expect(link).toHaveAttribute('href', 'https://www.canada.ca/fr.html');
  await expect(link).toHaveAttribute('hreflang', 'fr');
  await expect(
    page.getByRole('button', { name: 'Visiter le gouvernement du Canada sur son site Web', exact: true }),
  ).toBeVisible();
  await button.click();
  await expect(page.locator('html')).toHaveAttribute('data-opened-url', 'https://www.canada.ca/fr.html');
  await link.click();
  await expect(page.locator('html')).toHaveAttribute('data-opened-url', 'https://www.canada.ca/fr.html');
  await expect(activePage(page).locator('a[href="/solar-system/earth"]')).toHaveCount(1);
  await expect(page).toHaveURL('/resources');
});

test('supports a third content language, translated branding, section imagery and framework controls', async ({
  page,
}) => {
  await fixture(page, 'localized-content');
  await page.addInitScript(recordExternalOpening);
  await page.goto('/home');
  await page.getByRole('button', { name: 'Deutsch', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Eine Struktur, drei Sprachen');
  await expect(activePage(page).locator('app-image img').first()).toHaveAttribute(
    'src',
    'assets/content/images/de/solar-system.svg',
  );
  await expect(activePage(page).locator('app-image img').last()).toHaveAttribute(
    'src',
    'assets/content/images/earth.svg',
  );
  await expect(activePage(page).locator('.section-card-image')).toHaveAttribute(
    'src',
    'assets/content/images/de/solar-system.svg',
  );
  await page.getByRole('button', { name: 'Navigationsmenü öffnen', exact: true }).click();
  await expect(page.locator('.menu-brand img')).toHaveAttribute('src', 'assets/content/images/brand-de.svg');
  await page.getByRole('button', { name: 'Navigationsmenü schließen', exact: true }).click();
  await page.getByRole('button', { name: 'Ressourcen lesen', exact: true }).click();
  await expect(page).toHaveURL('/resources');
  await expect(page.getByRole('heading', { level: 1, name: 'Weiterlesen', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(activePage(page).locator('a')).toHaveAttribute('href', 'https://example.org/de/guide');
  await page.getByRole('button', { name: 'Besucherleitfaden online öffnen', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-opened-url', 'https://example.org/de/guide');
  await expect(page.locator('.diagnostics')).toHaveCount(0);
});

test('keeps fallback image descriptions coherent and marks fallback text with its actual language', async ({
  page,
}) => {
  await page.route('**/assets/content/sections/home.json', (route) =>
    route.fulfill({
      json: {
        title: { en: 'Home', fr: 'Accueil' },
        components: [
          { type: 'heading', level: 1, text: { en: 'English fallback heading' } },
          {
            type: 'image',
            src: { en: 'images/en/solar-system.svg', fr: 'images/fr/solar-system.svg' },
            fullSrc: { en: 'images/solar-system-full-en.svg' },
            alt: { en: 'English labeled diagram', fr: 'Diagramme français' },
            caption: { en: 'English caption', fr: 'Légende française' },
          },
          {
            type: 'link',
            text: { en: 'Read the guide', fr: 'Consulter le guide' },
            action: { type: 'external', target: { en: 'https://example.org/en/guide' } },
          },
        ],
      },
    }),
  );
  await page.goto('/home');
  await page.getByRole('button', { name: 'Français', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveAttribute('lang', 'en');
  await expect(activePage(page).locator('app-image img')).toHaveAttribute(
    'src',
    'assets/content/images/en/solar-system.svg',
  );
  await expect(activePage(page).locator('app-image img')).toHaveAttribute('alt', 'English labeled diagram');
  await expect(activePage(page).locator('figcaption')).toHaveAttribute('lang', 'en');
  await expect(activePage(page).locator('app-link a')).toHaveAttribute('hreflang', 'en');
  await page.locator('.diagnostics summary').click();
  await expect(page.locator('.diagnostics')).toContainText('I18N-002');
  await expect(page.locator('.diagnostics')).toContainText('components[1].fullSrc.fr');
});

for (const name of [
  'first-page',
  'first-application',
  'navigation',
  'rich-content',
  'bilingual-app',
  'accessible-app',
  'complete-app',
  'nested-hierarchy',
  'localized-content',
]) {
  test(`documentation application ${name} renders every referenced route`, async ({ page }) => {
    await fixture(page, name);
    const config = JSON.parse(await readFile(join(examples, name, 'app.json'), 'utf8')) as { sections: string[] };
    async function visit(slugs: string[], parent = ''): Promise<void> {
      for (const slug of slugs) {
        const url = parent + '/' + slug;
        const section: { sections?: string[] } = JSON.parse(
          await readFile(join(examples, name, 'sections', url.slice(1) + '.json'), 'utf8'),
        );
        await page.goto(url);
        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expect(page.locator('.diagnostics')).toHaveCount(0);
        for (const image of await activePage(page).locator('app-image img').all()) {
          await image.scrollIntoViewIfNeeded();
          await expect
            .poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0))
            .toBe(true);
        }
        await visit(section.sections ?? [], url);
      }
    }
    await visit(config.sections);
  });
}
