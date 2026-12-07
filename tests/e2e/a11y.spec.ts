import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { FIXTURES_URL, SITE_URL } from './urls';

const PAGES = [
  `${SITE_URL}/`,
  `${SITE_URL}/a-propos`,
  `${SITE_URL}/mentions-legales`,
  `${SITE_URL}/veille`,
  `${SITE_URL}/page-inexistante`,
  `${FIXTURES_URL}/veille`,
  `${FIXTURES_URL}/veille/2`,
];

for (const url of PAGES) {
  test(`no accessibility violation on ${url}`, async ({ page }) => {
    await page.goto(url);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target).join(', ')}`)).toEqual([]);
  });
}
