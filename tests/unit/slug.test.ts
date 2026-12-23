import { describe, expect, it } from 'vitest';
import { slugify } from '../../src/tools/slug';

describe('slugify', () => {
  it('makes lowercase slugs with hyphens', () => {
    expect(slugify('Hello World')).toBe('hello-world');
    expect(slugify('  Hello,   World!  ')).toBe('hello-world');
    expect(slugify('Café au lait')).toBe('cafe-au-lait');
    expect(slugify('Crème brûlée')).toBe('creme-brulee');
  });

  it('replaces ampersands with "and" and supports a custom separator', () => {
    expect(slugify('Tools & Tips')).toBe('tools-and-tips');
    expect(slugify('Hello World', '_')).toBe('hello_world');
    expect(slugify('A+B', '.')).toBe('a.b');
  });

  it('keeps letters from other languages and numbers', () => {
    expect(slugify('你好 世界')).toBe('你好-世界');
    expect(slugify('Version 2.0')).toBe('version-2-0');
  });

  it('returns an empty string for text without letters or numbers', () => {
    expect(slugify('')).toBe('');
    expect(slugify('!!! ---')).toBe('');
  });
});
