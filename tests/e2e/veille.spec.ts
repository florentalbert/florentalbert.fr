import { readdir, readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { parse as parseYaml } from 'yaml';
import { FIXTURES_URL, SITE_URL } from './urls';

const NOTES_PER_PAGE = 10;

// Notes the site must publish, in display order (same rules as getNotes in src/utils/veille.ts)
async function publishedNotes(dir: string): Promise<{ id: string; url: string }[]> {
  const files = (await readdir(dir)).filter((name) => name.endsWith('.md'));
  const notes = [];
  for (const name of files) {
    const frontmatter = (await readFile(`${dir}/${name}`, 'utf8')).match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
    const { date, title, url } = parseYaml(frontmatter) ?? {};
    if (date && String(title ?? '').trim() && url) notes.push({ id: name.slice(0, -3), url, time: new Date(date).getTime() });
  }
  return notes
    .toSorted((a, b) => b.time - a.time || a.id.localeCompare(b.id))
    .map(({ id, url }) => ({ id, url }));
}

const pagePath = (page: number) => (page > 1 ? `/veille/${page}` : '/veille');

test.describe('veille rendering, with fixed test notes', () => {
  test.use({ baseURL: FIXTURES_URL });

  for (const page of [1, 2]) {
    test(`page ${page} is unchanged`, async ({ page: browser }) => {
      await browser.goto(pagePath(page));
      await expect(browser).toHaveScreenshot(`veille-${page}.png`, { fullPage: true });
    });
  }
});

const SITES = [
  { name: 'real notes', baseURL: SITE_URL, dir: 'src/content/veille' },
  { name: 'test notes', baseURL: FIXTURES_URL, dir: 'tests/fixtures/veille' },
];

for (const { name, baseURL, dir } of SITES) {
  test.describe(`veille content, ${name}`, () => {
    test.use({ baseURL });
    test.beforeEach(({}, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'content does not depend on the width');
    });

    test('every published note has a card, in order, opening its article in a new tab', async ({ page }) => {
      const notes = await publishedNotes(dir);
      const lastPage = Math.max(1, Math.ceil(notes.length / NOTES_PER_PAGE));

      const cards = [];
      for (let n = 1; n <= lastPage; n++) {
        await page.goto(pagePath(n));
        for (const item of await page.locator('main li[id]').all()) {
          await expect(item.locator('p:empty, p:text-matches("^\\s*$")'), 'no blank summary').toHaveCount(0);
          const link = item.locator('a').first();
          cards.push({
            id: await item.getAttribute('id'),
            url: await link.getAttribute('href'),
            target: await link.getAttribute('target'),
            rel: await link.getAttribute('rel'),
          });
        }
      }

      expect(cards).toEqual(notes.map(({ id, url }) => ({ id, url, target: '_blank', rel: 'noopener' })));
      if (notes.length === 0) await expect(page.getByText('Les premières notes arrivent bientôt')).toBeVisible();
      expect((await page.request.get(pagePath(lastPage + 1))).status()).toBe(404);
    });

    test('the RSS feed lists every note, linked to its page', async ({ request }) => {
      const notes = await publishedNotes(dir);
      const rss = await (await request.get('/rss.xml')).text();
      const items = [...rss.matchAll(/<item>.*?<link>(.*?)<\/link><guid[^>]*>(.*?)<\/guid>/g)].map(([, link, guid]) => ({
        guid,
        link: new URL(link).pathname + new URL(link).hash,
      }));

      expect(items).toEqual(
        notes.map(({ id }, index) => ({ guid: id, link: `${pagePath(Math.floor(index / NOTES_PER_PAGE) + 1)}#${id}` })),
      );
    });
  });
}
