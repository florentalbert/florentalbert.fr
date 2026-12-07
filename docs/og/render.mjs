// Renders the share image and icons from the HTML templates in this folder.
// Usage: npm run og   (CHROME_PATH overrides the Chrome/Chromium executable)
import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (file) => fileURLToPath(new URL(file, import.meta.url));
const pub = (file) => fileURLToPath(new URL(`../../public/${file}`, import.meta.url));

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome' });

async function render(template, width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`file://${here(template)}`, { waitUntil: 'load' });
  const png = await page.screenshot();
  await page.close();
  return png;
}

writeFileSync(pub('og-image.png'), await render('og.html', 1200, 630));
writeFileSync(pub('apple-touch-icon.png'), await render('icon.html', 180, 180));

// ICO container holding a single 32×32 PNG
const icon = await render('icon.html', 32, 32);
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header.writeUInt8(32, 6);
header.writeUInt8(32, 7);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(icon.length, 14);
header.writeUInt32LE(22, 18);
writeFileSync(pub('favicon.ico'), Buffer.concat([header, icon]));

await browser.close();
console.log('og-image.png, apple-touch-icon.png, favicon.ico written to public/');
