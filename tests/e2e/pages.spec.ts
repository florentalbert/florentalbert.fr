import { expect, test } from '@playwright/test';

// Pages that must not change: any difference fails until the baselines are updated on purpose
const PAGES = [
  { name: 'accueil', path: '/' },
  { name: 'a-propos', path: '/a-propos' },
  { name: 'mentions-legales', path: '/mentions-legales' },
  { name: '404', path: '/page-inexistante' },
];

for (const { name, path } of PAGES) {
  test(`${name} is unchanged`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
  });
}

test('internal links lead to existing pages', async ({ page, request }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'same links at every width');

  const links = new Set<string>();
  for (const path of ['/', '/a-propos', '/mentions-legales', '/veille']) {
    await page.goto(path);
    const hrefs = await page.locator('a[href^="/"], link[href^="/"]').evaluateAll((elements) =>
      elements.map((element) => element.getAttribute('href') ?? ''),
    );
    for (const href of hrefs) links.add(href.split('#')[0] || '/');
  }

  for (const link of links) {
    expect((await request.get(link)).status(), link).toBe(200);
  }
});
