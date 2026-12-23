import { describe, expect, it } from 'vitest';
import { decodeBase64, encodeBase64 } from '../../src/tools/base64';

describe('encodeBase64', () => {
  it('encodes ASCII text', () => {
    expect(encodeBase64('hello')).toBe('aGVsbG8=');
    expect(encodeBase64('')).toBe('');
  });

  it('encodes Unicode text as UTF-8', () => {
    expect(encodeBase64('héllo')).toBe('aMOpbGxv');
    expect(encodeBase64('👋')).toBe('8J+Riw==');
    expect(decodeBase64(encodeBase64('Hello, 世界 👋'))).toBe('Hello, 世界 👋');
  });
});

describe('decodeBase64', () => {
  it('decodes ASCII and Unicode text', () => {
    expect(decodeBase64('aGVsbG8=')).toBe('hello');
    expect(decodeBase64('aMOpbGxv')).toBe('héllo');
    expect(decodeBase64('')).toBe('');
  });

  it('accepts whitespace, missing padding and unpadded length', () => {
    expect(decodeBase64('aGVs\nbG8=')).toBe('hello');
    expect(decodeBase64('aGVsbG8')).toBe('hello');
    expect(decodeBase64('YQ')).toBe('a');
  });

  it('rejects invalid characters', () => {
    expect(() => decodeBase64('!!!!')).toThrow(/Invalid Base64/);
    expect(() => decodeBase64('aGVsbG8*')).toThrow(/Invalid Base64/);
  });

  it('rejects impossible lengths', () => {
    expect(() => decodeBase64('a')).toThrow(/Invalid Base64/);
    expect(() => decodeBase64('abcde')).toThrow(/Invalid Base64/);
  });

  it('rejects bytes that are not valid UTF-8', () => {
    expect(() => decodeBase64('/w==')).toThrow(/not valid UTF-8/);
  });

  it('rejects misplaced padding', () => {
    expect(() => decodeBase64('aG=VsbG8=')).toThrow(/Invalid Base64/);
  });
});
