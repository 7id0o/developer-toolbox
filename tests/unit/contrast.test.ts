import { describe, expect, it } from 'vitest';
import { checkContrast, contrastRatio, formatContrast, relativeLuminance } from '../../src/tools/contrast';

describe('contrast checks', () => {
  it('calculates relative luminance for black and white', () => {
    expect(relativeLuminance({ r: 0, g: 0, b: 0 })).toBe(0);
    expect(relativeLuminance({ r: 255, g: 255, b: 255 })).toBeCloseTo(1, 10);
    expect(relativeLuminance({ r: 255, g: 0, b: 0 })).toBeCloseTo(0.2126, 4);
  });

  it('returns 21:1 for black on white and 1:1 for equal colors', () => {
    expect(contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBeCloseTo(21, 10);
    expect(contrastRatio({ r: 10, g: 20, b: 30 }, { r: 10, g: 20, b: 30 })).toBeCloseTo(1, 10);
  });

  it('passes WCAG levels for black and white', () => {
    const result = checkContrast('#000', '#fff');
    expect(result.ratio).toBe(21);
    expect(result).toMatchObject({ normalAA: true, largeAA: true, normalAAA: true, largeAAA: true });
    expect(result.foreground.hex).toBe('#000000');
    expect(result.background.hex).toBe('#ffffff');
  });

  it('fails levels for low-contrast pairs', () => {
    const low = checkContrast('#777', '#fff');
    expect(low.ratio).toBe(4.48);
    expect(low.normalAA).toBe(false);
    expect(low.largeAA).toBe(true);
    expect(low.normalAAA).toBe(false);
    expect(low.largeAAA).toBe(false);

    const same = checkContrast('#123456', '#123456');
    expect(same.ratio).toBe(1);
    expect(same).toMatchObject({ normalAA: false, largeAA: false, normalAAA: false, largeAAA: false });
  });

  it('accepts RGB, HSL and reversed colors', () => {
    const rgb = checkContrast('rgb(0, 0, 0)', 'rgb(255, 255, 255)');
    expect(rgb.ratio).toBe(21);
    const hsl = checkContrast('hsl(0, 0%, 0%)', 'hsl(0, 0%, 100%)');
    expect(hsl.ratio).toBe(21);
    expect(checkContrast('#fff', '#000').ratio).toBe(21);
  });

  it('reports invalid colors', () => {
    expect(() => checkContrast('', '#fff')).toThrow(/Input is empty/);
    expect(() => checkContrast('#fff', 'nope')).toThrow(/Invalid HEX color/);
  });

  it('formats a readable report', () => {
    const text = formatContrast(checkContrast('#777', '#fff'));
    expect(text).toContain('Contrast ratio: 4.48:1');
    expect(text).toContain('AA normal text (4.5:1): fail');
    expect(text).toContain('AA large text (3:1): pass');
  });
});
