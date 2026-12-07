import { defineConfig, devices } from '@playwright/test';
import { FIXTURES_URL, SITE_URL } from './tests/e2e/urls';

export default defineConfig({
  testDir: 'tests/e2e',
  // Baselines are only valid in the Playwright container (system fonts): no platform suffix
  snapshotPathTemplate: '{testDir}/__screenshots__/{testFilePath}/{arg}-{projectName}{ext}',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: SITE_URL,
  },
  expect: {
    toHaveScreenshot: { animations: 'disabled', caret: 'hide' },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 } },
    { name: 'mobile', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 } },
  ],
  webServer: [
    // Servers start one after the other: the first one runs both builds (they share Astro's cache)
    {
      command: 'npm run build:test && npx astro preview --port 4400 --ignore-lock',
      url: SITE_URL,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'npx astro preview --outDir dist-fixtures --port 4401 --ignore-lock',
      url: FIXTURES_URL,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
