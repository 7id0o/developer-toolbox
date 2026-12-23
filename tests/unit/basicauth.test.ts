import { describe, expect, it } from 'vitest';
import { decodeBasicAuth, encodeBasicAuth } from '../../src/tools/basicauth';

describe('Basic Auth generator and decoder', () => {
  it('builds an Authorization header from credentials', () => {
    expect(encodeBasicAuth('ada:secret')).toBe('Authorization: Basic YWRhOnNlY3JldA==\nBase64: YWRhOnNlY3JldA==');
    expect(encodeBasicAuth('user:pa:ss')).toContain('Base64: dXNlcjpwYTpzcw==');
  });

  it('decodes headers, Basic values and raw Base64 tokens', () => {
    const expected = 'Username: ada\nPassword: secret';
    expect(decodeBasicAuth('Authorization: Basic YWRhOnNlY3JldA==')).toBe(expected);
    expect(decodeBasicAuth('basic   YWRhOnNlY3JldA==')).toBe(expected);
    expect(decodeBasicAuth('YWRhOnNlY3JldA==')).toBe(expected);
    expect(decodeBasicAuth('Authorization: basic YWRhOnNlY3JldA==')).toBe(expected);
  });

  it('round-trips Unicode and colons in passwords', () => {
    const encoded = encodeBasicAuth('ada:pä:ss 世界');
    const token = encoded.split('\n')[1]?.replace('Base64: ', '') ?? '';
    expect(decodeBasicAuth(token)).toBe('Username: ada\nPassword: pä:ss 世界');
    expect(decodeBasicAuth(encodeBasicAuth('token:'))).toContain('Password: ');
  });

  it('rejects bad credentials and headers', () => {
    expect(() => encodeBasicAuth('')).toThrow(/Enter credentials/);
    expect(() => encodeBasicAuth('ada')).toThrow(/colon/);
    expect(() => encodeBasicAuth(':secret')).toThrow(/Username is empty/);
    expect(() => decodeBasicAuth('')).toThrow(/Enter a Basic Authorization/);
    expect(() => decodeBasicAuth('Authorization: Bearer abc')).toThrow(/not Basic/);
    expect(() => decodeBasicAuth('bm9jb2xvbg==')).toThrow(/no colon/);
    expect(() => decodeBasicAuth('!!!!')).toThrow(/Invalid Base64/);
  });
});
