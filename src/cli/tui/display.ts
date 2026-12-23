/** Display width and text clipping helpers for the terminal UI. */

import { style } from './style';

export { style };

/** Approximate terminal column width of one Unicode code point. */
export function charWidth(codePoint: number): number {
  if (codePoint === 0) return 0;
  if (codePoint < 32 || (codePoint >= 0x7f && codePoint < 0xa0)) return 0;
  if (codePoint >= 0x300 && codePoint <= 0x36f) return 0;
  if (codePoint >= 0x200b && codePoint <= 0x200f) return 0;
  if (codePoint >= 0xfe00 && codePoint <= 0xfe0f) return 0;
  if (
    (codePoint >= 0x1100 && codePoint <= 0x115f) ||
    (codePoint >= 0x2e80 && codePoint <= 0xa4cf && codePoint !== 0x303f) ||
    (codePoint >= 0xac00 && codePoint <= 0xd7a3) ||
    (codePoint >= 0xf900 && codePoint <= 0xfaff) ||
    (codePoint >= 0xfe30 && codePoint <= 0xfe6f) ||
    (codePoint >= 0xff00 && codePoint <= 0xff60) ||
    (codePoint >= 0xffe0 && codePoint <= 0xffe6) ||
    (codePoint >= 0x1f300 && codePoint <= 0x1faff) ||
    (codePoint >= 0x20000 && codePoint <= 0x3fffd)
  ) {
    return 2;
  }
  return 1;
}

export function displayWidth(text: string): number {
  let width = 0;
  for (const char of text) {
    width += charWidth(char.codePointAt(0) as number);
  }
  return width;
}

/** Make untrusted text safe to draw: no control sequences, no tabs. */
export function sanitizeLine(text: string): string {
  let out = '';
  for (const char of text) {
    const codePoint = char.codePointAt(0) as number;
    if (char === '\t') {
      out += '  ';
    } else if (codePoint < 0x20 || (codePoint >= 0x7f && codePoint < 0xa0)) {
      out += '?';
    } else {
      out += char;
    }
  }
  return out;
}

/** Remove ANSI SGR/CSI sequences for measuring or tests. */
export function stripAnsi(text: string): string {
  // eslint-disable-next-line no-control-regex
  return text.replace(/\x1b\[[0-9;?]*[ -/]*[@-~]/g, '');
}

export function truncateDisplay(text: string, width: number): string {
  const clean = sanitizeLine(text);
  if (width <= 0) return '';
  if (displayWidth(clean) <= width) return clean;
  if (width === 1) return '…';
  let out = '';
  let used = 0;
  for (const char of clean) {
    const charColumns = charWidth(char.codePointAt(0) as number);
    if (used + charColumns > width - 1) break;
    out += char;
    used += charColumns;
  }
  return `${out}…`;
}

/** Clip text to a width without adding an ellipsis. */
export function clipDisplay(text: string, width: number): string {
  const clean = sanitizeLine(text);
  if (width <= 0) return '';
  let out = '';
  let used = 0;
  for (const char of clean) {
    const charColumns = charWidth(char.codePointAt(0) as number);
    if (used + charColumns > width) break;
    out += char;
    used += charColumns;
  }
  return out;
}

export function padEndDisplay(text: string, width: number): string {
  const clean = sanitizeLine(text);
  const missing = Math.max(0, width - displayWidth(clean));
  return `${clean}${' '.repeat(missing)}`;
}

/** Wrap text into visual lines no wider than width. Keeps blank lines. */
export function wrapDisplay(text: string, width: number): string[] {
  const safeWidth = Math.max(1, width);
  const lines: string[] = [];
  const logical = text.split(/\r\n|\n|\r/);
  for (const rawLine of logical) {
    const clean = sanitizeLine(rawLine);
    if (clean === '') {
      lines.push('');
      continue;
    }
    let current = '';
    let currentWidth = 0;
    for (const char of clean) {
      const charColumns = charWidth(char.codePointAt(0) as number);
      if (currentWidth > 0 && currentWidth + charColumns > safeWidth) {
        lines.push(current);
        current = char;
        currentWidth = charColumns;
      } else {
        current += char;
        currentWidth += charColumns;
      }
    }
    lines.push(current);
  }
  return lines.length === 0 ? [''] : lines;
}
