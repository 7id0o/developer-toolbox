import { expect, test } from '@playwright/test';

test.describe('JSON formatter', () => {
  test('formats, minifies, validates and copies JSON', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/#/tool/json');

    const input = page.getByLabel('Input JSON');
    await input.fill('{"a":1,"b":[true,null,"x"]}');
    await page.getByRole('button', { name: 'Format', exact: true }).click();
    await expect(page.getByText('JSON is valid and formatted.')).toBeVisible();
    const formatted = '{\n  "a": 1,\n  "b": [\n    true,\n    null,\n    "x"\n  ]\n}';
    await expect(page.getByLabel('Output')).toHaveValue(formatted);

    await page.getByRole('button', { name: 'Copy output' }).click();
    await expect(page.getByRole('button', { name: 'Copied!' })).toBeVisible();
    // Some platforms (for example Windows) report clipboard newlines as CRLF.
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied.replace(/\r\n/g, '\n')).toBe(formatted);

    await page.getByRole('button', { name: 'Minify' }).click();
    await expect(page.getByLabel('Output')).toHaveValue('{"a":1,"b":[true,null,"x"]}');

    await input.fill('{\n  "a": 1,\n  oops\n}');
    await page.getByRole('button', { name: 'Format', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Invalid JSON at line 3');
    await expect(page.getByLabel('Output')).toHaveCount(0);

    await page.getByRole('button', { name: 'Example' }).click();
    await expect(input).toHaveValue(/"developer-toolbox"/);
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(input).toHaveValue('');
    await expect(page.getByText('JSON is valid and formatted.')).toHaveCount(0);
  });
});

test.describe('other tools', () => {
  test('Base64 encodes and decodes Unicode', async ({ page }) => {
    await page.goto('/#/tool/base64');
    await page.getByLabel('Input', { exact: true }).fill('héllo 👋');
    await page.getByRole('button', { name: 'Encode' }).click();
    await expect(page.getByLabel('Output')).toHaveValue('aMOpbGxvIPCfkYs=');
    await page.getByLabel('Input', { exact: true }).fill('aMOpbGxvIPCfkYs=');
    await page.getByRole('button', { name: 'Decode', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue('héllo 👋');

    await page.getByLabel('Input', { exact: true }).fill('!!!not base64!!!');
    await page.getByRole('button', { name: 'Decode', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Invalid Base64');
  });

  test('URL encoder and decoder handle valid and invalid input', async ({ page }) => {
    await page.goto('/#/tool/url');
    await page.getByLabel('Input', { exact: true }).fill('a b&c=日本語');
    await page.getByRole('button', { name: 'Encode' }).click();
    await expect(page.getByLabel('Output')).toHaveValue('a%20b%26c%3D%E6%97%A5%E6%9C%AC%E8%AA%9E');

    await page.getByLabel('Input', { exact: true }).fill('%E0%A4%A');
    await page.getByRole('button', { name: 'Decode', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Invalid URL-encoded input');
  });

  test('Timestamp converter handles seconds, milliseconds and dates', async ({ page }) => {
    await page.goto('/#/tool/timestamp');
    const input = page.getByLabel('Unix timestamp or date');
    await input.fill('1700000000');
    await page.getByRole('button', { name: 'Convert' }).click();
    await expect(page.getByText('2023-11-14T22:13:20.000Z', { exact: true })).toBeVisible();
    await expect(page.getByText('Unix timestamp (seconds)')).toBeVisible();
    await expect(page.getByText('1700000000000', { exact: true })).toBeVisible();

    await input.fill('1700000000000');
    await page.getByRole('button', { name: 'Convert' }).click();
    await expect(page.getByText('Unix timestamp (milliseconds)')).toBeVisible();

    await input.fill('2024-01-31T12:00:00Z');
    await page.getByRole('button', { name: 'Convert' }).click();
    await expect(page.getByText('Date string')).toBeVisible();
    await expect(page.getByText('1706702400', { exact: true })).toBeVisible();

    await input.fill('not-a-date');
    await page.getByRole('button', { name: 'Convert' }).click();
    await expect(page.getByRole('alert')).toContainText('Invalid date');
  });

  test('UUID generator creates multiple valid values', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/#/tool/uuid');
    await page.getByLabel(/Count/).fill('4');
    await page.getByRole('button', { name: 'Generate' }).click();
    const items = page.locator('.uuid-value');
    await expect(items).toHaveCount(4);
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
    for (const text of await items.allTextContents()) {
      expect(text).toMatch(uuidPattern);
    }
    await page.getByRole('button', { name: 'Copy all' }).click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied.split('\n')).toHaveLength(4);

    await page.getByLabel(/Count/).fill('0');
    await page.getByRole('button', { name: 'Generate' }).click();
    await expect(page.getByRole('alert')).toContainText('Count must be');
    await expect(items).toHaveCount(0);
  });

  test('Text utilities count and transform text', async ({ page }) => {
    await page.goto('/#/tool/text');
    const input = page.getByLabel('Input text');
    await input.fill('banana\nApple\nbanana\n  date  ');
    const stats = page.locator('.stats');
    await expect(stats).toContainText('Characters28');
    await expect(stats).toContainText('Words4');

    await page.getByRole('button', { name: 'Uppercase', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue('BANANA\nAPPLE\nBANANA\n  DATE  ');

    await page.getByRole('button', { name: 'Remove duplicate lines' }).click();
    await expect(page.getByLabel('Output')).toHaveValue('banana\nApple\n  date  ');

    // Each transform applies to the input text, not to the previous output.
    await page.getByRole('button', { name: 'Sort lines (A-Z)' }).click();
    await expect(page.getByLabel('Output')).toHaveValue('  date  \nApple\nbanana\nbanana');

    await page.getByRole('button', { name: 'Trim whitespace' }).click();
    await expect(page.getByLabel('Output')).toHaveValue('banana\nApple\nbanana\ndate');
  });

  test('Hash generator produces known SHA-256 and SHA-512 digests', async ({ page }) => {
    await page.goto('/#/tool/hash');
    await expect(page.getByText(/general-purpose hashes/)).toBeVisible();
    await page.getByLabel('Input text').fill('hello');
    await page.getByRole('button', { name: 'Generate hashes' }).click();
    await expect(page.getByLabel('SHA-256 (hex)')).toHaveValue(
      '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824',
    );
    await expect(page.getByLabel('SHA-512 (hex)')).toHaveValue(
      '9b71d224bd62f3785d96d46ad3ea3d73319bfbc2890caadae2dff72519673ca72323c3d99ba5c11d7c7acc6e14b8c5da0c4663475c2e5c3adef46f73bcdec043',
    );
  });

  test('Password generator respects options and never stores passwords', async ({ page }) => {
    await page.goto('/#/tool/password');
    const output = page.getByLabel('Generated password');
    const initial = (await output.textContent()) ?? '';
    expect(initial).toHaveLength(16);

    await page.getByRole('button', { name: 'Generate' }).click();
    await expect(output).not.toHaveText(initial);

    await page.getByLabel('Length:').fill('32');
    await expect(page.getByLabel('Length:')).toHaveValue('32');
    const long = (await output.textContent()) ?? '';
    expect(long).toHaveLength(32);

    await page.getByLabel('Lowercase (a-z)').uncheck();
    await page.getByLabel('Uppercase (A-Z)').uncheck();
    await page.getByLabel('Symbols (!@#$…)').uncheck();
    const digitsOnly = (await output.textContent()) ?? '';
    expect(digitsOnly).toMatch(/^[0-9]{32}$/);

    await page.getByLabel('Numbers (0-9)').uncheck();
    await expect(page.getByRole('alert')).toContainText('at least one character category');
    await expect(page.getByRole('button', { name: 'Copy password' })).toBeDisabled();

    const stored = await page.evaluate(() => JSON.stringify(Object.entries(localStorage)));
    expect(stored).not.toContain(digitsOnly);
  });

  test('Color converter converts values and reports invalid input', async ({ page }) => {
    await page.goto('/#/tool/color');
    const input = page.getByLabel('Color value');
    await expect(page.locator('.swatch')).toBeVisible();

    await input.fill('#ff6b35');
    await expect(page.locator('.kv')).toContainText('rgb(255, 107, 53)');
    await expect(page.locator('.kv')).toContainText('hsl(16, 100%, 60%)');

    await input.fill('rgb(59, 130, 246)');
    await expect(page.locator('.kv')).toContainText('#3b82f6');

    await input.fill('hsl(240, 100%, 50%)');
    await expect(page.locator('.kv')).toContainText('#0000ff');
    await expect(page.locator('.kv')).toContainText('rgb(0, 0, 255)');

    await page.locator('#color-picker').fill('#00ff00');
    await expect(input).toHaveValue('#00ff00');
    await expect(page.locator('.kv')).toContainText('rgb(0, 255, 0)');

    await input.fill('#12');
    await expect(page.getByRole('alert')).toContainText('Invalid HEX color');
    await expect(page.locator('.kv')).toHaveCount(0);
  });

  test('Text diff highlights additions and removals', async ({ page }) => {
    await page.goto('/#/tool/diff');
    await page.getByLabel('Original text').fill('a\nb\nc');
    await page.getByLabel('Changed text').fill('a\nc\nd');
    await page.getByRole('button', { name: 'Compare' }).click();
    await expect(page.getByText('Compared: 1 added, 1 removed, 2 unchanged.')).toBeVisible();
    await expect(page.locator('.diff-add')).toHaveCount(1);
    await expect(page.locator('.diff-add')).toContainText('d');
    await expect(page.locator('.diff-remove')).toHaveCount(1);
    await expect(page.locator('.diff-remove')).toContainText('b');
    await expect(page.locator('.diff-equal')).toHaveCount(2);

    await page.getByLabel('Original text').fill('same');
    await page.getByLabel('Changed text').fill('same');
    await page.getByRole('button', { name: 'Compare' }).click();
    await expect(page.getByText('No differences found.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Copy diff' })).toBeDisabled();
  });
});
