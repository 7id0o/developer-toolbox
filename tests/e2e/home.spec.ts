import { expect, test } from '@playwright/test';

test.describe('homepage and navigation', () => {
  test('shows all 41 tools grouped by category and opens a tool page', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Developer Toolbox');
    await expect(page.getByRole('heading', { level: 1, name: 'Developer Toolbox' })).toBeVisible();
    await expect(page.locator('.hero-desc')).toContainText('41 everyday developer utilities');
    await expect(page.locator('.tool-card')).toHaveCount(41);
    for (const category of ['Data', 'Encoding', 'Web', 'Text', 'Time & IDs', 'Numbers', 'Security', 'Design']) {
      await expect(page.getByRole('heading', { level: 2, name: category })).toBeVisible();
    }

    await page.getByRole('link', { name: /JSON Formatter/ }).click();
    await expect(page).toHaveURL(/#\/tool\/json$/);
    await expect(page.getByRole('heading', { level: 1, name: 'JSON Formatter' })).toBeVisible();
    await expect(page).toHaveTitle('JSON Formatter · Developer Toolbox');

    await page.getByRole('link', { name: /All tools/ }).first().click();
    await expect(page).toHaveURL(/#\/$/);
    await expect(page.locator('.tool-card')).toHaveCount(41);
  });

  test('supports direct tool links and a not-found page', async ({ page }) => {
    await page.goto('/#/tool/color');
    await expect(page.getByRole('heading', { level: 1, name: 'Color Converter' })).toBeVisible();

    await page.goto('/#/tool/does-not-exist');
    await expect(page.getByRole('heading', { level: 1, name: 'Tool not found' })).toBeVisible();
    await page.getByRole('link', { name: /Go back to all tools/ }).click();
    await expect(page.locator('.tool-card')).toHaveCount(41);
  });

  test('filters tools with search', async ({ page }) => {
    await page.goto('/');
    const search = page.getByLabel('Search tools');

    await search.fill('hash');
    await expect(page.locator('.tool-card')).toHaveCount(1);
    await expect(page.locator('.tool-card')).toContainText('Hash Generator');
    await expect(page.getByRole('heading', { level: 2, name: /Results/ })).toBeVisible();

    await search.fill('json');
    await expect(page.locator('.tool-card')).toHaveCount(5);
    await expect(page.getByRole('link', { name: /JSON Formatter/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /JSON \/ CSV Converter/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /JSON String Escape/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /JWT Decoder/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /\.env Converter/ })).toBeVisible();

    await search.fill('colour');
    await expect(page.locator('.tool-card')).toHaveCount(2);
    await expect(page.getByRole('link', { name: /Color Converter/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Color Contrast Checker/ })).toBeVisible();

    await search.fill('zzzz-nothing');
    await expect(page.locator('.tool-card')).toHaveCount(0);
    await expect(page.getByText(/No tools match/)).toBeVisible();

    await search.fill('');
    await expect(page.locator('.tool-card')).toHaveCount(41);
  });

  test('every tool page renders', async ({ page }) => {
    const tools: Array<[string, string]> = [
      ['json', 'JSON Formatter'],
      ['jsoncsv', 'JSON / CSV Converter'],
      ['jsonstring', 'JSON String Escape / Unescape'],
      ['base64', 'Base64 Converter'],
      ['base64url', 'Base64URL Converter'],
      ['url', 'URL Encoder / Decoder'],
      ['hex', 'Hex Encoder / Decoder'],
      ['binary', 'Binary Encoder / Decoder'],
      ['unicode', 'Unicode Escape / Unescape'],
      ['html', 'HTML Entity Encoder / Decoder'],
      ['base32', 'Base32 Encoder / Decoder'],
      ['urlparse', 'URL Parser'],
      ['httpstatus', 'HTTP Status Lookup'],
      ['dotenv', '.env Converter'],
      ['chmod', 'Chmod Calculator'],
      ['mime', 'MIME Type Lookup'],
      ['text', 'Text Utilities'],
      ['case', 'Case Converter'],
      ['slug', 'Slug Generator'],
      ['whitespace', 'Whitespace Cleaner'],
      ['lorem', 'Lorem Ipsum Generator'],
      ['diff', 'Text Diff'],
      ['markdown', 'Markdown to HTML'],
      ['timestamp', 'Timestamp Converter'],
      ['uuid', 'UUID Generator'],
      ['duration', 'Date Duration Calculator'],
      ['cron', 'Cron Expression Explainer'],
      ['dateinfo', 'Date Info & Week Number'],
      ['base', 'Number Base Converter'],
      ['bytes', 'Byte Size Converter'],
      ['subnet', 'IPv4 Subnet Calculator'],
      ['roman', 'Roman Numeral Converter'],
      ['hash', 'Hash Generator'],
      ['hmac', 'HMAC Generator'],
      ['password', 'Password Generator'],
      ['random', 'Random String Generator'],
      ['jwt', 'JWT Decoder'],
      ['basicauth', 'Basic Auth Generator'],
      ['color', 'Color Converter'],
      ['contrast', 'Color Contrast Checker'],
      ['aspect', 'Aspect Ratio Calculator'],
    ];
    expect(tools).toHaveLength(41);
    for (const [id, name] of tools) {
      await page.goto(`/#/tool/${id}`);
      await expect(page.getByRole('heading', { level: 1, name, exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: /All tools/ }).first()).toBeVisible();
      await expect(page.locator('main h1')).toHaveCount(1);
    }
  });
});
