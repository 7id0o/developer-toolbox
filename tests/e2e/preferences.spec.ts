import { expect, test } from '@playwright/test';

test.describe('theme switching', () => {
  test.use({ colorScheme: 'dark' });

  test('switches between dark and light and remembers the choice', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'dark');

    const toggle = page.getByRole('button', { name: /Switch to light theme/ });
    await toggle.click();
    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(page.getByRole('button', { name: /Switch to dark theme/ })).toBeVisible();

    // Wait for the CSS color transition to finish before reading the background.
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor))
      .toBe('rgb(246, 247, 249)');

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'light');
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(246, 247, 249)');

    await page.getByRole('button', { name: /Switch to dark theme/ }).click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    expect(await page.evaluate(() => localStorage.getItem('devtoolbox:theme'))).toBe('dark');
  });
});

test.describe('favorites', () => {
  test('adds and removes a favorite on the homepage and it persists', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 2, name: 'Favorites' })).toHaveCount(0);

    await page.getByRole('button', { name: 'Add JSON Formatter to favorites' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Favorites' })).toBeVisible();

    const favoritesSection = page.locator('section[aria-label="Favorites"]');
    await expect(favoritesSection.locator('.tool-card')).toHaveCount(1);
    await expect(favoritesSection).toContainText('JSON Formatter');
    await expect(favoritesSection.getByRole('button', { name: 'Remove JSON Formatter from favorites' })).toBeVisible();

    await page.reload();
    await expect(page.locator('section[aria-label="Favorites"] .tool-card')).toHaveCount(1);

    await favoritesSection.getByRole('button', { name: /Remove JSON Formatter/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Favorites' })).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('devtoolbox:favorites'))).toBe('[]');
  });

  test('favorites from the tool page stay in sync with the homepage', async ({ page }) => {
    await page.goto('/#/tool/password');
    const toggle = page.getByRole('button', { name: 'Favorite' });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expect(page.getByRole('button', { name: 'Favorited' })).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('link', { name: /All tools/ }).first().click();
    await expect(page.locator('section[aria-label="Favorites"]')).toContainText('Password Generator');
  });
});
