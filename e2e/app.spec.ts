import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

async function openMenu(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Open navigation menu', exact: true }).click();
  await expect(page.locator('ion-menu')).toHaveClass(/show-menu/);
}

async function expectMenuClosed(page: Page): Promise<void> {
  await expect(page.locator('ion-menu')).not.toHaveClass(/show-menu/);
}

async function expectHeading(page: Page, title: string): Promise<void> {
  await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
}

const activePage = (page: Page) => page.locator('app-section-renderer.ion-page:not(.ion-page-hidden)');

test('initializes from JSON with a mobile shell and generated landing cards', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page).toHaveURL('/home');
  await expectHeading(page, 'A small window on a vast universe');
  await expect(page.getByRole('button', { name: 'Open navigation menu', exact: true })).toBeVisible();
  const menu = page.getByRole('navigation', { name: 'Explore sections', exact: true });
  await expect(menu.getByRole('link')).toHaveCount(3);
  expect(await menu.locator('a').evaluateAll((links) => links.map((link) => link.getAttribute('href')))).toEqual([
    '/solar-system',
    '/resources',
    '/about',
  ]);
  await expect(menu.getByRole('link', { name: 'Solar System', exact: true })).toBeVisible();
  await expect(page.locator('.diagnostics')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('opens, expands, selects and dismisses the Ionic navigation menu', async ({ page }) => {
  await page.goto('/home');
  await openMenu(page);
  const menu = page.locator('ion-menu');
  const solar = menu.getByRole('button', { name: 'Solar System — Subsections', exact: true });
  await expect(solar).toHaveAttribute('aria-expanded', 'false');
  await solar.focus();
  await page.keyboard.press('Space');
  await expect(solar).toHaveAttribute('aria-expanded', 'true');
  await menu.getByRole('button', { name: 'Mars — Subsections', exact: true }).click();
  await menu.getByRole('link', { name: 'Exploration', exact: true }).click();
  await expect(page).toHaveURL('/solar-system/mars/exploration');
  await expectMenuClosed(page);
  await expectHeading(page, 'Explore with questions');
  await expect(page.locator('main')).toBeFocused();
  await openMenu(page);
  await expect(menu.getByRole('link', { name: 'Exploration', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.keyboard.press('Escape');
  await expectMenuClosed(page);
  await expect(page.getByRole('button', { name: 'Open navigation menu', exact: true })).toBeFocused();
});

test('supports direct deep links, refresh, Ionic back and browser back', async ({ page }) => {
  await page.goto('/solar-system/mars/exploration');
  await expectHeading(page, 'Explore with questions');
  await page.reload();
  await expectHeading(page, 'Explore with questions');
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page).toHaveURL('/solar-system/mars');
  await expectHeading(page, 'Mars, a world of clues');
  await page.getByRole('button', { name: 'How we explore', exact: true }).click();
  await expect(page).toHaveURL('/solar-system/mars/exploration');
  await expectHeading(page, 'Explore with questions');
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page).toHaveURL('/solar-system/mars');
  await expectHeading(page, 'Mars, a world of clues');
  await page.goBack();
  await expect(page).toHaveURL('/solar-system/mars/exploration');
});

test('switches language reactively in header, content, menu and accessibility labels', async ({ page }) => {
  await page.goto('/solar-system/earth');
  await expectHeading(page, 'Earth, our shared home');
  let contentRequests = 0;
  page.on('request', (request) => {
    if (request.url().includes('/assets/content/') && request.url().endsWith('.json')) contentRequests++;
  });
  await page.getByRole('button', { name: 'Français', exact: true }).click();
  await expect(page).toHaveURL('/solar-system/earth');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expectHeading(page, 'La Terre, notre foyer commun');
  await expect(page.locator('.shell-toolbar ion-title')).toHaveText('Terre');
  await expect(page.getByRole('img')).toHaveAttribute('alt', /Schéma de la Terre/);
  await expect(page.getByRole('button', { name: 'Français', exact: true })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Retour', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Ouvrir le menu de navigation', exact: true }).click();
  await expect(page.locator('ion-menu')).toHaveClass(/show-menu/);
  await expect(page.locator('ion-menu').getByRole('link', { name: 'Terre', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(page.locator('.menu-brand')).toContainText('Explorer l’univers');
  await page.getByRole('button', { name: 'Fermer le menu de navigation', exact: true }).click();
  await expectMenuClosed(page);
  expect(contentRequests).toBe(0);
  await expect(page).toHaveTitle(/Explorer l’univers/);
  await page.reload();
  await expectHeading(page, 'La Terre, notre foyer commun');
});

test('generates children cards from the owning section and preserves cached page context', async ({ page }) => {
  await page.goto('/solar-system');
  const menu = page.getByRole('navigation', { name: 'Explore subsections', exact: true });
  await expect(menu.getByRole('link')).toHaveCount(2);
  await expect(menu.getByRole('link', { name: 'Earth', exact: true })).toBeVisible();
  await expect(menu.getByRole('link', { name: 'Mars', exact: true })).toBeVisible();
  await menu.getByRole('link', { name: 'Earth', exact: true }).click();
  await expectHeading(page, 'Earth, our shared home');
  // Retained views must still contain their own content, rather than following global navigation.
  await expect(page.locator('app-section-renderer.ion-page-hidden app-section-menu a')).toHaveCount(2);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expectHeading(page, 'Our Solar System');
  await expect(
    page.getByRole('navigation', { name: 'Explore subsections', exact: true }).getByRole('link'),
  ).toHaveCount(2);
});

test('opens the zoomable image viewer with keyboard controls and restores focus', async ({ page }) => {
  await page.goto('/solar-system/mars');
  const trigger = page.getByRole('button', { name: /Open image viewer/ });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const viewer = page.getByRole('dialog', { name: 'Image viewer', exact: true });
  await expect(viewer).toBeVisible();
  await expect(viewer.getByRole('button', { name: 'Close image viewer', exact: true })).toBeFocused();
  await viewer.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await expect(viewer.locator('output')).toHaveText('150%');
  await page.keyboard.press('Escape');
  await expect(viewer).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test('provides skip navigation, visible focus, safe links and large-text reflow', async ({ page }) => {
  await page.goto('/resources');
  const skip = page.getByRole('link', { name: 'Skip to content', exact: true });
  await skip.focus();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Visit the Government of Canada website', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Government of Canada website', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  const nasa = page.getByRole('link', { name: 'NASA science', exact: true });
  await expect(nasa).toBeFocused();
  await expect(nasa).toHaveAttribute('href', 'https://science.nasa.gov/');
  await expect(nasa).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(nasa).toHaveCSS('outline-style', 'solid');
  await page.setViewportSize({ width: 320, height: 800 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(
    await activePage(page)
      .locator('.section-body')
      .evaluate((element) => element.scrollWidth <= element.clientWidth),
  ).toBe(true);
});

test('keeps desktop navigation visible and lays out cards with the Ionic grid', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 1000 });
  await page.goto('/home');
  await expect(page.locator('ion-split-pane')).toHaveClass(/split-pane-visible/);
  await expect(page.getByRole('button', { name: 'Open navigation menu', exact: true })).toHaveCount(0);
  await expect(page.locator('ion-menu').getByRole('link', { name: 'Resources', exact: true })).toBeVisible();
  const cards = page.locator('app-section-menu .section-card-link');
  const first = await cards.nth(0).boundingBox();
  const second = await cards.nth(1).boundingBox();
  expect(first?.y).toBe(second?.y);
  expect(first?.x).toBeLessThan(second?.x ?? 0);
  await page.locator('ion-menu').getByRole('link', { name: 'Resources', exact: true }).click();
  await expectHeading(page, 'Keep exploring');
  await expect(page.locator('ion-menu').getByRole('link', { name: 'Resources', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('new JSON sections and localized metadata appear in both navigation presentations', async ({ page }) => {
  await page.route('**/assets/content/app.json', (route) =>
    route.fulfill({
      json: {
        name: { en: 'Demo', fr: 'Démo' },
        version: '1',
        languages: ['en', 'fr'],
        defaultLanguage: 'en',
        logo: 'images/earth.svg',
        sections: ['home', 'resources', 'new-section'],
      },
    }),
  );
  await page.route('**/assets/content/sections/home.json', (route) =>
    route.fulfill({ json: { title: 'Home', components: [{ type: 'section-menu', source: 'root' }] } }),
  );
  await page.route('**/assets/content/sections/resources.json', (route) =>
    route.fulfill({
      json: {
        title: { en: 'Library', fr: 'Bibliothèque' },
        icon: 'book-outline',
        description: { en: 'Read and discover.', fr: 'Lisez et découvrez.' },
        components: [],
      },
    }),
  );
  await page.route('**/assets/content/sections/new-section.json', (route) =>
    route.fulfill({ json: { components: [] } }),
  );
  await page.goto('/home');
  const cards = page.getByRole('navigation', { name: 'Explore sections', exact: true });
  await expect(cards.getByRole('link', { name: 'New Section', exact: true })).toBeVisible();
  await expect(cards.getByRole('link', { name: 'Library', exact: true })).toContainText('Read and discover.');
  await expect(cards.locator('ion-icon').first()).toHaveJSProperty('src', 'assets/ionicons/book-outline.svg');
  await openMenu(page);
  const menu = page.locator('ion-menu');
  await expect(menu.locator('.menu-brand img')).toHaveAttribute('alt', '');
  await expect(menu.getByRole('link', { name: 'Library', exact: true })).toContainText('Read and discover.');
  await expect(menu.getByRole('link', { name: 'New Section', exact: true })).toBeVisible();
  await expect(
    menu.locator('a.side-navigation-link').filter({ hasText: 'Read and discover.' }).locator('ion-icon'),
  ).toHaveJSProperty('src', 'assets/ionicons/book-outline.svg');
  await page.keyboard.press('Escape');
  await expectMenuClosed(page);
  await page.getByRole('button', { name: 'Français', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Bibliothèque', exact: true })).toContainText('Lisez et découvrez.');
  await page.getByRole('button', { name: 'Ouvrir le menu de navigation', exact: true }).click();
  await expect(menu.getByRole('link', { name: 'Bibliothèque', exact: true })).toContainText('Lisez et découvrez.');
  await menu.getByRole('link', { name: 'New Section', exact: true }).click();
  await expect(page).toHaveURL('/new-section');
  await expectHeading(page, 'New Section');
});

test('presents fatal configuration errors with source and property diagnostics', async ({ page }) => {
  await page.route('**/assets/content/app.json', (route) => route.fulfill({ json: { name: 'Broken app' } }));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Application configuration could not be loaded.');
  await expect(page.locator('.diagnostics')).toContainText('SCHEMA-001');
  await expect(page.locator('.diagnostics')).toContainText('assets/content/app.json');
  await expect(page.locator('.diagnostics')).toContainText('sections');
});

test('handles malformed JSON and missing sections without an uncontrolled crash', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/assets/content/sections/solar-system/mars.json', (route) =>
    route.fulfill({ body: '{broken JSON', contentType: 'application/json' }),
  );
  await page.route('**/assets/content/sections/resources.json', (route) => route.fulfill({ status: 404, body: '' }));
  await page.goto('/solar-system/mars');
  await expect(page.getByRole('alert')).toHaveText('Content unavailable');
  await page.locator('.diagnostics summary').click();
  await expect(page.locator('.diagnostics')).toContainText('SECTION-LOAD');
  await openMenu(page);
  await page.locator('ion-menu').getByRole('link', { name: 'Resources', exact: true }).click();
  await expectMenuClosed(page);
  await expect(page.getByRole('alert')).toHaveText('Content unavailable');
  expect(errors).toEqual([]);
});

test('isolates invalid components and missing images with visible diagnostics', async ({ page }) => {
  await page.route('**/assets/content/sections/home.json', (route) =>
    route.fulfill({
      json: {
        title: 'Test home',
        components: [
          { type: 'card', children: [{ type: 'paragraph', text: 'Still visible' }, { type: 'unknown' }] },
          { type: 'image', src: 'images/missing.svg', alt: 'Missing illustration' },
        ],
      },
    }),
  );
  await page.route('**/assets/content/images/missing.svg', (route) => route.fulfill({ status: 404, body: '' }));
  await page.goto('/home');
  await expect(page.getByText('Still visible', { exact: true })).toBeVisible();
  await expect(page.getByText('Content unavailable', { exact: true })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Image unavailable');
  await page.locator('.diagnostics summary').click();
  await expect(page.locator('.diagnostics')).toContainText('components[0].children[1]');
});

test('renders an unknown-route state', async ({ page }) => {
  await page.goto('/no-such-section');
  await expectHeading(page, 'Page not found');
  await page.getByRole('link', { name: 'Return to the first section', exact: true }).click();
  await expect(page).toHaveURL('/home');
});

test('opens external hyperlinks through the browser destination adapter', async ({ page, context }) => {
  await context.route('https://science.nasa.gov/', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<p>External destination reached</p>' }),
  );
  await page.goto('/resources');
  const opened = context.waitForEvent('page');
  await page.getByRole('link', { name: 'NASA science', exact: true }).click();
  const destination = await opened;
  await expect(destination).toHaveURL('https://science.nasa.gov/');
  await expect(destination.getByText('External destination reached', { exact: true })).toBeVisible();
  await expect(page).toHaveURL('/resources');
  await destination.close();
});

for (const layout of ['grid', 'list']) {
  test(`renders ${layout} section menus and activates their destinations`, async ({ page }) => {
    await page.route('**/assets/content/sections/home.json', (route) =>
      route.fulfill({
        json: {
          components: [
            { type: 'heading', text: 'Choose a section', level: 1 },
            { type: 'section-menu', source: 'root', layout },
          ],
        },
      }),
    );
    await page.setViewportSize({ width: 820, height: 1000 });
    await page.goto('/home');
    await expectHeading(page, 'Choose a section');
    const menu = page.getByRole('navigation', { name: 'Explore sections', exact: true });
    await expect(menu.getByRole('link')).toHaveCount(3);
    if (layout === 'grid') {
      const cards = menu.locator('.section-card-link');
      expect((await cards.nth(0).boundingBox())?.y).toBe((await cards.nth(2).boundingBox())?.y);
    } else await expect(menu.locator('ion-list ion-item')).toHaveCount(3);
    await menu.getByRole('link', { name: 'Resources', exact: true }).click();
    await expectHeading(page, 'Keep exploring');
  });
}

test('keeps the mobile drawer usable at 200 percent text size', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/home');
  await expectHeading(page, 'A small window on a vast universe');
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  await openMenu(page);
  const bounds = await page.locator('ion-menu .menu-inner').boundingBox();
  expect(bounds?.width).toBeLessThanOrEqual(320);
  const close = page.getByRole('button', { name: 'Close navigation menu', exact: true });
  await expect(close).toBeInViewport();
  await close.click();
  await expectMenuClosed(page);
});
