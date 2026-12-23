export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export interface Hsl {
  h: number;
  s: number;
  l: number;
}

export interface ColorValue {
  rgb: Rgb;
  hsl: Hsl;
  hex: string;
  rgbString: string;
  hslString: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function parseNumber(token: string, name: string): number {
  const t = token.trim();
  if (!/^-?\d+(\.\d+)?$/.test(t)) throw new Error(`Invalid ${name} value: "${token.trim()}".`);
  return Number(t);
}

export function parseHex(input: string): Rgb {
  let hex = input.trim();
  if (hex.startsWith('#')) hex = hex.slice(1);
  if (!/^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hex)) {
    throw new Error('Invalid HEX color. Use 3 or 6 hex digits, for example #1e90ff or #fff.');
  }
  const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

export function parseRgb(input: string): Rgb {
  const match = /^rgb\s*\(\s*([^,]+),\s*([^,]+),\s*([^)]+)\)$/i.exec(input.trim());
  if (!match) throw new Error('Invalid RGB color. Use rgb(255, 128, 0).');
  const r = parseNumber(match[1] ?? '', 'red');
  const g = parseNumber(match[2] ?? '', 'green');
  const b = parseNumber(match[3] ?? '', 'blue');
  for (const [name, value] of [['red', r], ['green', g], ['blue', b]] as const) {
    if (value < 0 || value > 255) throw new Error(`RGB ${name} must be between 0 and 255.`);
  }
  return { r: Math.round(r), g: Math.round(g), b: Math.round(b) };
}

export function parseHsl(input: string): Hsl {
  const match = /^hsl\s*\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)%\s*,\s*(-?[\d.]+)%\s*\)$/i.exec(input.trim());
  if (!match) throw new Error('Invalid HSL color. Use hsl(210, 100%, 50%).');
  const h = parseNumber(match[1] ?? '', 'hue');
  const s = parseNumber(match[2] ?? '', 'saturation');
  const l = parseNumber(match[3] ?? '', 'lightness');
  if (s < 0 || s > 100) throw new Error('HSL saturation must be between 0 and 100.');
  if (l < 0 || l > 100) throw new Error('HSL lightness must be between 0 and 100.');
  return { h: ((h % 360) + 360) % 360, s, l };
}

export function rgbToHex({ r, g, b }: Rgb): string {
  const toHex = (v: number) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const delta = max - min;
  let h = 0;
  let s = 0;
  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    if (max === rn) h = ((gn - bn) / delta) % 6;
    else if (max === gn) h = (bn - rn) / delta + 2;
    else h = (rn - gn) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToRgb({ h, s, l }: Hsl): Rgb {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;
  let rp: number;
  let gp: number;
  let bp: number;
  if (hn < 60) [rp, gp, bp] = [c, x, 0];
  else if (hn < 120) [rp, gp, bp] = [x, c, 0];
  else if (hn < 180) [rp, gp, bp] = [0, c, x];
  else if (hn < 240) [rp, gp, bp] = [0, x, c];
  else if (hn < 300) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];
  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255),
  };
}

export function describeRgb(rgb: Rgb): ColorValue {
  const hsl = rgbToHsl(rgb);
  return {
    rgb,
    hsl,
    hex: rgbToHex(rgb),
    rgbString: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
    hslString: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
  };
}

/** Parse a HEX, rgb() or hsl() string. A bare value is treated as HEX. */
export function convertColor(input: string): ColorValue {
  const trimmed = input.trim();
  if (trimmed === '') throw new Error('Input is empty. Enter a HEX, RGB or HSL color.');
  if (/^rgb\s*\(/i.test(trimmed)) return describeRgb(parseRgb(trimmed));
  if (/^hsl\s*\(/i.test(trimmed)) return describeRgb(hslToRgb(parseHsl(trimmed)));
  return describeRgb(parseHex(trimmed));
}
