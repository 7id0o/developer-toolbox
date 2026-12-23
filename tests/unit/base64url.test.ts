import { describe, expect, it } from 'vitest';
import { decodeBase64Url, encodeBase64Url } from '../../src/tools/base64url';

describe('Base64URL encoding', () => {
  it('uses - and _ and removes padding', () => {
    expect(encodeBase64Url('hello')).toBe('aGVsbG8');
    expect(encodeBase64Url('?>?')).toBe('Pz4_');
    expect(encodeBase64Url('')).toBe('');
  });

  it('encodes Unicode as UTF-8', () => {
    expect(encodeBase64Url('héllo')).toBe('aMOpbGxv');
    expect(encodeBase64Url('👋')).toBe('8J-Riw');
  });

  it('round-trips Unicode text', () => {
    const text = 'Hello, 世界 👋';
    expect(decodeBase64Url(encodeBase64Url(text))).toBe(text);
  });
});

describe('Base64URL decoding', () => {
  it('accepts optional padding and whitespace', () => {
    expect(decodeBase64Url('aGVsbG8')).toBe('hello');
    expect(decodeBase64Url('aGVsbG8=')).toBe('hello');
    expect(decodeBase64Url('8J-Riw')).toBe('👋');
    expect(decodeBase64Url('aGVs\nbG8')).toBe('hello');
    expect(decodeBase64Url('')).toBe('');
  });

  it('rejects standard Base64 characters and malformed input', () => {
    expect(() => decodeBase64Url('a+b/')).toThrow(/Invalid Base64URL/);
    expect(() => decodeBase64Url('a')).toThrow(/Invalid Base64URL/);
    expect(() => decodeBase64Url('aG=VsbG8')).toThrow(/Invalid Base64URL/);
  });

  it('rejects bytes that are not valid UTF-8', () => {
    expect(() => decodeBase64Url('_w')).toThrow(/not valid UTF-8/);
  });
});
