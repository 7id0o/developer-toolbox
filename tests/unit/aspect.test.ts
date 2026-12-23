import { describe, expect, it } from 'vitest';
import { calculateAspect } from '../../src/tools/aspect';

describe('aspect ratio calculator', () => {
  it('simplifies common pixel sizes', () => {
    expect(calculateAspect('1920x1080')).toBe('Input: 1920 × 1080\nRatio: 16:9\nDecimal: 1.778\nOrientation: landscape');
    expect(calculateAspect('1024x768')).toContain('Ratio: 4:3');
    expect(calculateAspect('1080 × 1920')).toContain('Ratio: 9:16');
    expect(calculateAspect('1080 × 1920')).toContain('Orientation: portrait');
    expect(calculateAspect('720x720')).toContain('Ratio: 1:1');
    expect(calculateAspect('720x720')).toContain('Orientation: square');
  });

  it('accepts ratios and decimal values', () => {
    expect(calculateAspect('16:9')).toBe('Input: 16:9\nRatio: 16:9\nDecimal: 1.778\nOrientation: landscape');
    expect(calculateAspect('4/3')).toContain('Ratio: 4:3');
    expect(calculateAspect('1.5x1')).toContain('Ratio: 3:2');
    expect(calculateAspect('1.5x1')).toContain('Decimal: 1.500');
    expect(calculateAspect(' 21 x 9 ')).toContain('Ratio: 7:3');
  });

  it('reports invalid input', () => {
    expect(() => calculateAspect('')).toThrow(/Enter a size or ratio/);
    expect(() => calculateAspect('1920')).toThrow(/Invalid size or ratio/);
    expect(() => calculateAspect('0x1080')).toThrow(/greater than zero/);
    expect(() => calculateAspect('-16:9')).toThrow(/Invalid size or ratio/);
    expect(() => calculateAspect('16:abc')).toThrow(/Invalid size or ratio/);
    expect(() => calculateAspect('1.1234567x1')).toThrow(/at most 6 decimal places/);
  });
});
