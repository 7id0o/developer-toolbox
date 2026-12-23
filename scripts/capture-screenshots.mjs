// Captures real screenshots of the built app for the README.
// Usage: npm run preview -- --port 4174 &  node scripts/capture-screenshots.mjs
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const BASE = process.env.SCREENSHOT_URL ?? 'http://127.0.0.1:4174';
const OUT = 'docs/screenshots';
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch();

// Desktop, dark theme, homepage
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
  const page = await context.newPage();
  await page.goto(`${BASE}/`);
  await page.locator('.tool-card').first().waitFor();
  await page.screenshot({ path: `${OUT}/home-dark.png` });
  await context.close();
}

// Desktop, light theme, JSON formatter with output
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await context.newPage();
  await page.goto(`${BASE}/#/tool/json`);
  await page.getByLabel('Input JSON').fill('{"name":"developer-toolbox","version":1,"private":true,"tools":["json","base64","url"]}');
  await page.getByRole('button', { name: 'Format', exact: true }).click();
  await page.getByLabel('Output').waitFor();
  await page.screenshot({ path: `${OUT}/json-formatter-light.png` });
  await context.close();
}

// Mobile, dark theme, homepage
{
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    colorScheme: 'dark',
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.goto(`${BASE}/`);
  await page.locator('.tool-card').first().waitFor();
  await page.screenshot({ path: `${OUT}/home-mobile.png` });
  await context.close();
}

await browser.close();
console.log('Saved screenshots to', OUT);
