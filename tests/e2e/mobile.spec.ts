import { expect, test } from '@playwright/test';

test.describe('mobile layout', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('homepage and a tool page fit the viewport without horizontal scrolling', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.tool-card')).toHaveCount(41);

    const noOverflow = async () =>
      page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    expect(await noOverflow()).toBe(true);

    // Single-column grid on narrow screens.
    const cards = page.locator('.tool-card');
    const first = await cards.nth(0).boundingBox();
    const second = await cards.nth(1).boundingBox();
    expect(first && second && second.y > first.y).toBe(true);
    expect(first ? first.width > 300 : false).toBe(true);

    await page.getByRole('link', { name: /Text Diff/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Text Diff' })).toBeVisible();
    expect(await noOverflow()).toBe(true);

    // Textareas are stacked on mobile and usable.
    const before = page.getByLabel('Original text');
    const after = page.getByLabel('Changed text');
    const beforeBox = await before.boundingBox();
    const afterBox = await after.boundingBox();
    expect(beforeBox && afterBox && afterBox.y > beforeBox.y).toBe(true);

    await before.fill('one\ntwo');
    await after.fill('one\nthree');
    await page.getByRole('button', { name: 'Compare' }).click();
    await expect(page.getByText(/Compared: 1 added, 1 removed/)).toBeVisible();
    expect(await noOverflow()).toBe(true);
  });

  test('search, theme toggle and copy remain usable on mobile', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    await page.getByLabel('Search tools').fill('uuid');
    await expect(page.locator('.tool-card')).toHaveCount(1);
    await page.getByRole('link', { name: /UUID Generator/ }).click();

    await page.getByLabel(/Count/).fill('2');
    await page.getByRole('button', { name: 'Generate' }).click();
    await expect(page.locator('.uuid-value')).toHaveCount(2);

    await page.getByRole('button', { name: 'Copy all' }).click();
    await expect(page.getByRole('button', { name: 'Copied!' })).toBeVisible();
    expect((await page.evaluate(() => navigator.clipboard.readText())).split('\n')).toHaveLength(2);

    const html = page.locator('html');
    const before = await html.getAttribute('data-theme');
    await page.locator('.theme-toggle').click();
    await expect(html).not.toHaveAttribute('data-theme', before ?? '');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  });
});
