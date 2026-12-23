import { describe, expect, it } from 'vitest';
import { formatMimeInfo, formatMimeList, listMimeTypes, lookupMime } from '../../src/tools/mime';

describe('MIME type lookup', () => {
  it('finds entries by extension, file name and MIME value', () => {
    expect(lookupMime('json').mime).toBe('application/json');
    expect(lookupMime('.JSON').mime).toBe('application/json');
    expect(lookupMime('photo.png').mime).toBe('image/png');
    expect(lookupMime('docs/archive.tar.gz').mime).toBe('application/gzip');
    expect(lookupMime('application/json; charset=utf-8').mime).toBe('application/json');
    expect(lookupMime('  image/jpeg  ').extensions).toEqual(['jpg', 'jpeg']);
    expect(lookupMime('text/plain').kind).toBe('Text');
  });

  it('formats one entry and the full list', () => {
    const svg = formatMimeInfo(lookupMime('svg'));
    expect(svg).toContain('Extension: .svg');
    expect(svg).toContain('MIME type: image/svg+xml');
    expect(svg).toContain('Kind: Image');
    expect(svg).toContain('Use: SVG image');
    expect(listMimeTypes().length).toBeGreaterThan(40);
    const list = formatMimeList();
    expect(list).toContain('.json — application/json — JSON data');
    expect(list).toContain('.png — image/png');
  });

  it('reports unknown or empty input', () => {
    expect(() => lookupMime('')).toThrow(/Enter a file extension or MIME type/);
    expect(() => lookupMime('nope')).toThrow(/No MIME type found/);
    expect(() => lookupMime('application/nope')).toThrow(/No MIME type found/);
  });
});
