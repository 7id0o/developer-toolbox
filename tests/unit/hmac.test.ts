import { describe, expect, it } from 'vitest';
import { createHmac } from '../../src/tools/hmac';

describe('createHmac', () => {
  it('matches the known HMAC-SHA-256 test vector', async () => {
    await expect(createHmac('The quick brown fox jumps over the lazy dog', 'key', 'SHA-256')).resolves.toBe(
      'f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8',
    );
  });

  it('matches RFC 4231 test case 1 for HMAC-SHA-512', async () => {
    const secret = '\x0b'.repeat(20);
    await expect(createHmac('Hi There', secret, 'SHA-512')).resolves.toBe(
      '87aa7cdea5ef619d4ff0b4241a1d6cb02379f4e2ce4ec2787ad0b30545e17cdedaa833b7d6b8a702038b274eaea3f4e4be9d914eeb61f1702e696c203a126854',
    );
  });

  it('defaults to SHA-256 and handles Unicode', async () => {
    const digest = await createHmac('héllo 👋', 's3cret');
    expect(digest).toMatch(/^[0-9a-f]{64}$/);
    await expect(createHmac('héllo 👋', 's3cret', 'SHA-256')).resolves.toBe(digest);
  });

  it('rejects an empty secret', async () => {
    await expect(createHmac('message', '')).rejects.toThrow(/Secret key is empty/);
  });
});
