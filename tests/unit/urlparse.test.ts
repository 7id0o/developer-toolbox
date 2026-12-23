import { describe, expect, it } from 'vitest';
import { formatParsedUrl, parseUrl } from '../../src/tools/urlparse';

describe('parseUrl', () => {
  it('splits a full URL into components', () => {
    const parsed = parseUrl('https://user:pass@example.com:8080/path/to?x=1&x=2&name=Ada%20Lovelace#top');
    expect(parsed).toMatchObject({
      protocol: 'https:',
      username: 'user',
      password: 'pass',
      hostname: 'example.com',
      port: '8080',
      origin: 'https://example.com:8080',
      pathname: '/path/to',
      search: '?x=1&x=2&name=Ada%20Lovelace',
      hash: '#top',
    });
    expect(parsed.params).toEqual([
      { key: 'x', value: '1' },
      { key: 'x', value: '2' },
      { key: 'name', value: 'Ada Lovelace' },
    ]);
  });

  it('handles a URL without a path, query or port', () => {
    const parsed = parseUrl('https://example.com');
    expect(parsed.pathname).toBe('/');
    expect(parsed.port).toBe('');
    expect(parsed.search).toBe('');
    expect(parsed.hash).toBe('');
    expect(parsed.params).toEqual([]);
  });

  it('rejects empty input and relative URLs', () => {
    expect(() => parseUrl('')).toThrow(/Input is empty/);
    expect(() => parseUrl('example.com/path')).toThrow(/Invalid URL/);
    expect(() => parseUrl('not a url')).toThrow(/Invalid URL/);
  });
});

describe('formatParsedUrl', () => {
  it('prints components and query parameters', () => {
    const text = formatParsedUrl(parseUrl('https://example.com/search?q=hello+world&page=2#results'));
    expect(text).toContain('Protocol: https:');
    expect(text).toContain('Host: example.com');
    expect(text).toContain('Port: (default)');
    expect(text).toContain('Path: /search');
    expect(text).toContain('q = hello world');
    expect(text).toContain('page = 2');
    expect(text).toContain('Fragment: #results');
  });
});
