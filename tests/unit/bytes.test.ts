import { describe, expect, it } from 'vitest';
import { byteSizeTable, convertByteSize, formatByteSize, normalizeByteUnit, parseByteSize } from '../../src/tools/bytes';

describe('parseByteSize', () => {
  it('uses decimal units for KB/MB/GB/TB and binary units for KiB/MiB/GiB/TiB', () => {
    expect(parseByteSize('1 KB')).toEqual({ bytes: 1000, unit: 'KB' });
    expect(parseByteSize('1 MB')).toEqual({ bytes: 1_000_000, unit: 'MB' });
    expect(parseByteSize('1 GB')).toEqual({ bytes: 1_000_000_000, unit: 'GB' });
    expect(parseByteSize('1 KiB')).toEqual({ bytes: 1024, unit: 'KiB' });
    expect(parseByteSize('1 MiB')).toEqual({ bytes: 1_048_576, unit: 'MiB' });
    expect(parseByteSize('2 GiB')).toEqual({ bytes: 2_147_483_648, unit: 'GiB' });
  });

  it('accepts lowercase units, optional spaces and a missing unit', () => {
    expect(parseByteSize('1.5 gb')).toEqual({ bytes: 1_500_000_000, unit: 'GB' });
    expect(parseByteSize('512')).toEqual({ bytes: 512, unit: 'B' });
    expect(parseByteSize(' 1.5MiB ')).toEqual({ bytes: 1.5 * 1024 * 1024, unit: 'MiB' });
    expect(normalizeByteUnit('mib')).toBe('MiB');
  });

  it('rejects empty, negative, unknown-unit and malformed input', () => {
    expect(() => parseByteSize('')).toThrow(/Input is empty/);
    expect(() => parseByteSize('-1 GB')).toThrow(/cannot be negative/);
    expect(() => parseByteSize('1 XB')).toThrow(/Unknown byte unit/);
    expect(() => parseByteSize('abc')).toThrow(/Invalid byte size/);
    expect(() => parseByteSize('1 GB extra')).toThrow(/Invalid byte size/);
  });
});

describe('byte conversions', () => {
  it('converts a size to a target unit', () => {
    expect(convertByteSize('1 GiB', 'MiB')).toBe('1024 MiB');
    expect(convertByteSize('1.5 GB', 'MB')).toBe('1500 MB');
    expect(convertByteSize('1024', 'KiB')).toBe('1 KiB');
    expect(convertByteSize('1 GB', 'KiB')).toBe('976562.5 KiB');
  });

  it('formats a table of all units', () => {
    const table = byteSizeTable('1 GB');
    expect(table.bytes).toBe(1_000_000_000);
    expect(table.rows).toHaveLength(9);
    const mib = table.rows.find((row) => row.unit === 'MiB');
    expect(mib?.text).toBe('953.674316 MiB');
    const b = table.rows.find((row) => row.unit === 'B');
    expect(b?.text).toBe('1000000000 B');
    expect(formatByteSize(1024, 'KiB')).toBe('1 KiB');
  });
});
