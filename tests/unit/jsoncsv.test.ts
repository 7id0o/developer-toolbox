import { describe, expect, it } from 'vitest';
import { csvToJson, jsonToCsv } from '../../src/tools/jsoncsv';

describe('jsonToCsv', () => {
  it('uses the union of keys in encounter order', () => {
    expect(jsonToCsv('[{"name":"Ada","role":"Engineer"},{"name":"Linus","lang":"C"}]')).toBe(
      'name,role,lang\nAda,Engineer,\nLinus,,C',
    );
  });

  it('quotes commas, quotes and newlines and serializes nested values', () => {
    const input = JSON.stringify([
      { text: 'a,b', note: 'say "hi"', lines: 'one\ntwo', tags: ['x', 'y'], extra: { a: 1 }, empty: null, active: true },
    ]);
    expect(jsonToCsv(input)).toBe('text,note,lines,tags,extra,empty,active\n"a,b","say ""hi""","one\ntwo","[""x"",""y""]","{""a"":1}",,true');
  });

  it('returns an empty string for an empty array', () => {
    expect(jsonToCsv('[]')).toBe('');
  });

  it('rejects invalid JSON, non-arrays and non-object items', () => {
    expect(() => jsonToCsv('')).toThrow(/Input is empty/);
    expect(() => jsonToCsv('{bad')).toThrow(/Invalid JSON/);
    expect(() => jsonToCsv('{"a":1}')).toThrow(/array of objects/);
    expect(() => jsonToCsv('[1,2]')).toThrow(/Item 1 is not an object/);
    expect(() => jsonToCsv('[{"a":1},null]')).toThrow(/Item 2 is not an object/);
  });
});

describe('csvToJson', () => {
  it('converts a simple CSV file to objects with string values', () => {
    expect(JSON.parse(csvToJson('name,age\nAda,36\nLinus,55'))).toEqual([
      { name: 'Ada', age: '36' },
      { name: 'Linus', age: '55' },
    ]);
  });

  it('handles quoted fields, doubled quotes, embedded newlines and CRLF', () => {
    const csv = 'name,note\r\n"Doe, Jane","She said ""hi""\nand left"\r\nBob,plain\r\n';
    expect(JSON.parse(csvToJson(csv))).toEqual([
      { name: 'Doe, Jane', note: 'She said "hi"\nand left' },
      { name: 'Bob', note: 'plain' },
    ]);
  });

  it('fills missing cells with empty strings and keeps header order', () => {
    expect(JSON.parse(csvToJson('a,b,c\n1\n,,\n2,3,4'))).toEqual([
      { a: '1', b: '', c: '' },
      { a: '', b: '', c: '' },
      { a: '2', b: '3', c: '4' },
    ]);
  });

  it('rejects empty input, duplicate or empty headers, extra cells and bad quotes', () => {
    expect(() => csvToJson('')).toThrow(/Input is empty/);
    expect(() => csvToJson('a,a\n1,2')).toThrow(/Duplicate CSV column/);
    expect(() => csvToJson('a,\n1,2')).toThrow(/empty column name/);
    expect(() => csvToJson('a,b\n1,2,3')).toThrow(/row 2 has 3 values/);
    expect(() => csvToJson('a\n"unterminated')).toThrow(/Unterminated quoted field/);
    expect(() => csvToJson('a\nva"lue')).toThrow(/Unexpected quote/);
  });
});
