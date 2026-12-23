import { expect, test } from '@playwright/test';

test.describe('new tools', () => {
  test('JSON / CSV converter runs both modes and reports errors', async ({ page }) => {
    await page.goto('/#/tool/jsoncsv');
    const input = page.getByLabel('Input', { exact: true });
    await input.fill('[{"name":"Ada","role":"Engineer"},{"name":"Linus","lang":"C"}]');
    await page.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue('name,role,lang\nAda,Engineer,\nLinus,,C');

    await input.fill('name,role\nAda,Engineer\nLinus,"C, creator"');
    await page.getByRole('button', { name: 'CSV to JSON', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveCount(0);
    await page.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue(/"name": "Linus"/);
    await expect(page.getByLabel('Output')).toHaveValue(/"role": "C, creator"/);

    await input.fill('{"not":"an array"}');
    await page.getByRole('button', { name: 'JSON to CSV', exact: true }).click();
    await page.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('array of objects');
    await expect(page.getByLabel('Output')).toHaveCount(0);
  });

  test('encoding tools encode and decode from their mode buttons', async ({ page }) => {
    const cases = [
      { id: 'hex', encodeMode: 'Encode', decodeMode: 'Decode', input: 'hi', encoded: '6869' },
      { id: 'binary', encodeMode: 'Encode', decodeMode: 'Decode', input: 'hi', encoded: '01101000 01101001' },
      { id: 'base64url', encodeMode: 'Encode', decodeMode: 'Decode', input: 'hi', encoded: 'aGk' },
      { id: 'unicode', encodeMode: 'Escape', decodeMode: 'Unescape', input: 'café', encoded: 'caf\\u00E9' },
      { id: 'html', encodeMode: 'Escape', decodeMode: 'Unescape', input: '<a&b>', encoded: '&lt;a&amp;b&gt;' },
    ];
    for (const item of cases) {
      await page.goto(`/#/tool/${item.id}`);
      const input = page.getByLabel('Input', { exact: true });
      const run = page.getByRole('button', { name: 'Run', exact: true });
      await input.fill(item.input);
      await page.getByRole('button', { name: item.encodeMode, exact: true }).click();
      await run.click();
      await expect(page.getByLabel('Output')).toHaveValue(item.encoded);
      await expect(page.getByRole('button', { name: 'Copy output' })).toBeEnabled();

      await input.fill(item.encoded);
      await page.getByRole('button', { name: item.decodeMode, exact: true }).click();
      await run.click();
      await expect(page.getByLabel('Output')).toHaveValue(item.input);
    }

    await page.goto('/#/tool/hex');
    await page.getByLabel('Input', { exact: true }).fill('zz');
    await page.getByRole('button', { name: 'Decode', exact: true }).click();
    await page.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Invalid hexadecimal input');
  });

  test('text and web helpers transform input', async ({ page }) => {
    await page.goto('/#/tool/case');
    await page.getByLabel('Input', { exact: true }).fill('hello World_test-value 2');
    await page.getByRole('button', { name: 'snake_case', exact: true }).click();
    await page.getByRole('button', { name: 'Convert', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue('hello_world_test_value_2');
    await page.getByRole('button', { name: 'camelCase', exact: true }).click();
    await page.getByRole('button', { name: 'Convert', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue('helloWorldTestValue2');

    await page.goto('/#/tool/slug');
    await page.getByLabel('Title or text').fill('Hello, World! Café & Tea');
    await page.getByRole('button', { name: 'Create slug' }).click();
    await expect(page.getByLabel('Output')).toHaveValue('hello-world-cafe-and-tea');

    await page.goto('/#/tool/whitespace');
    await page.getByLabel('Input', { exact: true }).fill('  a   b  \n\n  c  ');
    await page.getByRole('button', { name: 'Collapse spaces', exact: true }).click();
    await page.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue('a b\n\nc');

    await page.goto('/#/tool/lorem');
    await page.getByLabel('Count').fill('3');
    await page.getByRole('button', { name: 'Words', exact: true }).click();
    await page.getByRole('button', { name: 'Generate', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue('lorem ipsum dolor');

    await page.goto('/#/tool/urlparse');
    await page.getByLabel('URL').fill('https://example.com:8080/search?q=hello+world&page=2#results');
    await page.getByRole('button', { name: 'Parse', exact: true }).click();
    const parsed = page.getByLabel('Output');
    await expect(parsed).toHaveValue(/Host: example\.com/);
    await expect(parsed).toHaveValue(/q = hello world/);
    await page.getByLabel('URL').fill('example.com/path');
    await page.getByRole('button', { name: 'Parse', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Invalid URL');

    await page.goto('/#/tool/httpstatus');
    await page.getByLabel('Status code').fill('404');
    await page.getByRole('button', { name: 'Look up', exact: true }).click();
    const status = page.getByLabel('Output');
    await expect(status).toHaveValue(/404 Not Found/);
    await expect(status).toHaveValue(/Client error/);
    await page.getByLabel('Status code').fill('999');
    await page.getByRole('button', { name: 'Look up', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Unknown HTTP status code');

    await page.goto('/#/tool/dotenv');
    await page.getByLabel('Input', { exact: true }).fill('# app\nAPP_NAME=toolbox\nexport PORT=3000\nGREETING="hello world"');
    await page.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue(/"PORT": "3000"/);
    await page.getByRole('button', { name: 'To shell', exact: true }).click();
    await page.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue(/export PORT='3000'/);
  });

  test('time, number and web calculators produce results', async ({ page }) => {
    await page.goto('/#/tool/duration');
    await page.getByLabel('Start date').fill('2024-01-01T00:00:00Z');
    await page.getByLabel('End date').fill('2024-01-04T05:06:07Z');
    await page.getByRole('button', { name: 'Calculate', exact: true }).click();
    await expect(page.getByText('3 days, 5 hours, 6 minutes, 7 seconds')).toBeVisible();
    await expect(page.getByText('P3DT5H6M7S')).toBeVisible();
    await page.getByLabel('Start date').fill('nonsense');
    await page.getByRole('button', { name: 'Calculate', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Invalid start date');
    await expect(page.getByText('P3DT5H6M7S')).toHaveCount(0);

    await page.goto('/#/tool/cron');
    await page.getByLabel('Cron expression').fill('*/15 9-17 * * 1-5');
    await page.getByRole('button', { name: 'Explain', exact: true }).click();
    const cron = page.getByLabel('Output');
    await expect(cron).toHaveValue(/Minute: \*\/15 \(0, 15, 30, 45\)/);
    await expect(cron).toHaveValue(/Day of week: 1-5 \(1, 2, 3, 4, 5\)/);
    await expect(cron).toHaveValue(/Next runs \(local time\):/);
    await page.getByLabel('Cron expression').fill('* * * *');
    await page.getByRole('button', { name: 'Explain', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('5 fields');

    await page.goto('/#/tool/base');
    await page.getByLabel('Number').fill('255');
    await page.getByRole('button', { name: 'Convert', exact: true }).click();
    const bases = page.getByLabel('Output');
    await expect(bases).toHaveValue(/bin: 0b11111111/);
    await expect(bases).toHaveValue(/hex: 0xff/);
    await page.getByRole('button', { name: 'Hexadecimal', exact: true }).click();
    await page.getByRole('button', { name: 'Convert', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue('0xff');
    await page.getByLabel('Number').fill('0b1010');
    await page.getByRole('button', { name: 'All bases', exact: true }).click();
    await page.getByRole('button', { name: 'Convert', exact: true }).click();
    await expect(bases).toHaveValue(/dec: 10\nhex: 0xa/);
    await page.getByLabel('Number').fill('xyz');
    await page.getByRole('button', { name: 'Convert', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Invalid dec number');
    await expect(page.getByLabel('Output')).toHaveCount(0);

    await page.goto('/#/tool/bytes');
    await page.getByLabel('Size').fill('1.5 GB');
    await page.getByRole('button', { name: 'Convert', exact: true }).click();
    const bytes = page.getByLabel('Output');
    await expect(bytes).toHaveValue(/MB: 1500 MB/);
    await expect(bytes).toHaveValue(/MiB: 1430\.511475 MiB/);

    await page.goto('/#/tool/subnet');
    await page.getByLabel('IPv4 CIDR').fill('192.168.1.10/24');
    await page.getByRole('button', { name: 'Calculate', exact: true }).click();
    const subnet = page.getByLabel('Output');
    await expect(subnet).toHaveValue(/CIDR: 192\.168\.1\.0\/24/);
    await expect(subnet).toHaveValue(/Usable hosts: 254/);

    await page.goto('/#/tool/chmod');
    await page.getByLabel('Mode').fill('755');
    await page.getByRole('button', { name: 'Convert', exact: true }).click();
    const chmod = page.getByLabel('Output');
    await expect(chmod).toHaveValue(/Octal: 0755/);
    await expect(chmod).toHaveValue(/Symbolic: rwxr-xr-x/);
    await page.getByLabel('Mode').fill('rw-r-Sr--');
    await page.getByRole('button', { name: 'Convert', exact: true }).click();
    await expect(chmod).toHaveValue(/Octal: 2644/);
    await expect(chmod).toHaveValue(/Special bits: setgid/);
  });

  test('JWT decoder shows claims and says the signature is not verified', async ({ page }) => {
    await page.goto('/#/tool/jwt');
    await page.getByRole('button', { name: 'Example' }).click();
    await expect(page.getByText('JWT decoded. The signature was NOT verified.')).toBeVisible();
    const result = page.locator('.result-card');
    await expect(result).toContainText('"alg": "HS256"');
    await expect(result).toContainText('"name": "Ada Lovelace"');
    await expect(result).toContainText('(not expired)');
    await expect(result).toContainText('Signature (not verified)');

    await page.getByLabel('JWT').fill('not.a.jwt');
    await page.getByRole('button', { name: 'Decode', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Invalid JWT');
    await expect(result).toHaveCount(0);
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(page.getByLabel('JWT')).toHaveValue('');
  });

  test('HMAC generator matches the known test vector and validates the secret', async ({ page }) => {
    await page.goto('/#/tool/hmac');
    await page.getByRole('button', { name: 'Example' }).click();
    await expect(page.getByLabel('Output')).toHaveValue('f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8');
    await expect(page.getByText('HMAC generated with SHA-256 (hex).')).toBeVisible();
    expect(await page.getByLabel('Secret key').getAttribute('type')).toBe('password');

    await page.getByLabel('Algorithm').selectOption('SHA-512');
    await page.getByRole('button', { name: 'Generate HMAC' }).click();
    await expect(page.getByLabel('Output')).toHaveValue(/^[0-9a-f]{128}$/);
    await expect(page.getByText('HMAC generated with SHA-512 (hex).')).toBeVisible();

    await page.getByLabel('Secret key').fill('');
    await page.getByRole('button', { name: 'Generate HMAC' }).click();
    await expect(page.getByRole('alert')).toContainText('Secret key is empty');
    await expect(page.getByLabel('Output')).toHaveCount(0);
    const storage = await page.evaluate(() => JSON.stringify(Object.entries(localStorage)));
    expect(storage).not.toContain('key');
  });

  test('Color contrast checker reports ratios and validation errors', async ({ page }) => {
    await page.goto('/#/tool/contrast');
    const foreground = page.getByLabel('Foreground color', { exact: true });
    const background = page.getByLabel('Background color', { exact: true });
    await foreground.fill('#000');
    await background.fill('#fff');
    const results = page.getByLabel('Contrast results');
    await expect(results).toContainText('21.00:1');
    await expect(results.locator('.badge-pass')).toHaveCount(4);

    await foreground.fill('#777777');
    await expect(results).toContainText('4.48:1');
    await expect(results.locator('.badge-fail')).toHaveCount(3);

    await page.getByRole('button', { name: 'Swap colors' }).click();
    await expect(foreground).toHaveValue('#fff');
    await expect(background).toHaveValue('#777777');
    await expect(results).toContainText('4.48:1');

    await foreground.fill('nope');
    await expect(page.getByRole('alert')).toContainText('Invalid HEX color');
    await expect(results).toHaveCount(0);
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(foreground).toHaveValue('#3b82f6');
    await expect(background).toHaveValue('#ffffff');
  });

  test('Random string generator respects length, count and categories', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/#/tool/random');
    const values = page.locator('.uuid-list .uuid-value');
    await expect(values).toHaveCount(1);
    expect((await values.first().textContent()) ?? '').toHaveLength(32);

    await page.getByLabel(/Count/).fill('3');
    await expect(values).toHaveCount(3);
    expect((await values.first().textContent()) ?? '').toHaveLength(32);

    await page.getByRole('button', { name: 'Copy all' }).click();
    await expect(page.getByRole('button', { name: 'Copied!' })).toBeVisible();
    expect((await page.evaluate(() => navigator.clipboard.readText())).split('\n')).toHaveLength(3);

    await page.getByLabel('Lowercase (a-z)').uncheck();
    await page.getByLabel('Uppercase (A-Z)').uncheck();
    await page.getByLabel('Symbols (!@#$…)').uncheck();
    for (const text of await values.allTextContents()) expect(text).toMatch(/^[0-9]{32}$/);

    await page.getByLabel('Numbers (0-9)').uncheck();
    await expect(page.getByRole('alert')).toContainText('at least one character category');
    await expect(page.getByRole('button', { name: 'Copy all' })).toBeDisabled();

    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(values).toHaveCount(1);
    await page.getByRole('button', { name: 'Example' }).click();
    await expect(values).toHaveCount(3);
    for (const text of await values.allTextContents()) expect(text).toHaveLength(24);
  });

  test('new JSON, Base32 and MIME tools work in the browser', async ({ page }) => {
    await page.goto('/#/tool/jsonstring');
    const jsonInput = page.getByLabel('Input', { exact: true });
    await jsonInput.fill('a "b"\n');
    await page.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue('"a \\"b\\"\\n"');
    await jsonInput.fill('"a \\"b\\"\\n"');
    await page.getByRole('button', { name: 'Unescape', exact: true }).click();
    await page.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue('a "b"\n');

    await page.goto('/#/tool/base32');
    const base32Input = page.getByLabel('Input', { exact: true });
    await base32Input.fill('foobar');
    await page.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue('MZXW6YTBOI======');
    await base32Input.fill('MZXW6YTBOI======');
    await page.getByRole('button', { name: 'Decode', exact: true }).click();
    await page.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue('foobar');

    await page.goto('/#/tool/mime');
    await page.getByLabel('Extension or MIME type').fill('json');
    await page.getByRole('button', { name: 'Find', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue(/MIME type: application\/json/);
    await page.getByRole('button', { name: 'List all', exact: true }).click();
    await page.getByRole('button', { name: 'Find', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue(/\.json — application\/json/);
  });

  test('new Markdown, date, Roman, Basic Auth and aspect tools work in the browser', async ({ page }) => {
    await page.goto('/#/tool/markdown');
    await page.getByLabel('Markdown').fill('# Hello\n\nThis is **bold**.');
    await page.getByRole('button', { name: 'Convert', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue('<h1>Hello</h1>\n<p>This is <strong>bold</strong>.</p>');

    await page.goto('/#/tool/dateinfo');
    await page.getByLabel('Date').fill('2024-01-01');
    await page.getByRole('button', { name: 'Show info', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue(/ISO week: 2024-W01/);

    await page.goto('/#/tool/roman');
    const romanInput = page.getByLabel('Number or Roman numeral');
    await romanInput.fill('1994');
    await page.getByRole('button', { name: 'Convert', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue('MCMXCIV');
    await romanInput.fill('MCMXCIV');
    await page.getByRole('button', { name: 'Convert', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue('1994');

    await page.goto('/#/tool/basicauth');
    await page.getByLabel('Input', { exact: true }).fill('ada:secret');
    await page.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue(/Authorization: Basic YWRhOnNlY3JldA==/);
    await page.getByRole('button', { name: 'Decode', exact: true }).click();
    await page.getByLabel('Input', { exact: true }).fill('Authorization: Basic YWRhOnNlY3JldA==');
    await page.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue(/Username: ada/);
    await expect(page.getByLabel('Output')).toHaveValue(/Password: secret/);

    await page.goto('/#/tool/aspect');
    const aspectInput = page.getByLabel('Size or ratio');
    await aspectInput.fill('1920x1080');
    await page.getByRole('button', { name: 'Calculate', exact: true }).click();
    await expect(page.getByLabel('Output')).toHaveValue(/Ratio: 16:9/);
    await aspectInput.fill('bad');
    await page.getByRole('button', { name: 'Calculate', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Invalid size or ratio');
  });
});
