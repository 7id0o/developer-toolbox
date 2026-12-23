import { describe, expect, it } from 'vitest';
import { decodeUrlComponent, encodeUrlComponent } from '../../src/tools/url';

describe('encodeUrlComponent', () => {
  it('encodes reserved characters and spaces', () => {
    expect(encodeUrlComponent('hello world&x=1')).toBe('hello%20world%26x%3D1');
    expect(encodeUrlComponent('a/b?c=d#e')).toBe('a%2Fb%3Fc%3Dd%23e');
    expect(encodeUrlComponent('')).toBe('');
  });

  it('encodes Unicode text as UTF-8 percent sequences', () => {
    expect(encodeUrlComponent('日本語')).toBe('%E6%97%A5%E6%9C%AC%E8%AA%9E');
    expect(encodeUrlComponent('👋')).toBe('%F0%9F%91%8B');
  });

  it('rejects unpaired surrogates', () => {
    expect(() => encodeUrlComponent('\uD800')).toThrow(/surrogate/);
  });
});

describe('decodeUrlComponent', () => {
  it('decodes percent-encoded text', () => {
    expect(decodeUrlComponent('hello%20world%26x%3D1')).toBe('hello world&x=1');
    expect(decodeUrlComponent('%E6%97%A5')).toBe('日');
    expect(decodeUrlComponent('plain')).toBe('plain');
    expect(decodeUrlComponent('')).toBe('');
  });

  it('round-trips arbitrary Unicode', () => {
    const text = 'https://example.com/search?q=hello world&lang=日本語 👋';
    expect(decodeUrlComponent(encodeUrlComponent(text))).toBe(text);
  });

  it('rejects malformed percent sequences', () => {
    expect(() => decodeUrlComponent('%E0%A4%A')).toThrow(/Invalid URL-encoded input/);
    expect(() => decodeUrlComponent('%')).toThrow(/Invalid URL-encoded input/);
    expect(() => decodeUrlComponent('%ZZ')).toThrow(/Invalid URL-encoded input/);
  });
});
