/**
 * Escape everything outside printable ASCII as \uXXXX (or \u{XXXXX} above U+FFFF).
 * Backslashes are doubled so the output can be unescaped without loss.
 */
export function escapeUnicode(input: string): string {
  let out = '';
  for (const char of input) {
    const codePoint = char.codePointAt(0) as number;
    if (char === '\\') {
      out += '\\\\';
    } else if (codePoint >= 0x20 && codePoint <= 0x7e) {
      out += char;
    } else if (codePoint <= 0xffff) {
      out += `\\u${codePoint.toString(16).toUpperCase().padStart(4, '0')}`;
    } else {
      out += `\\u{${codePoint.toString(16).toUpperCase()}}`;
    }
  }
  return out;
}

const ESCAPE_LABEL = 'Use \\\\ for a backslash, \\uXXXX for a 4-digit escape, or \\u{XXXXX} for a code point.';

/** Decode \\, \uXXXX and \u{...} escapes. Throws on malformed escapes. */
export function unescapeUnicode(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i += 1) {
    const char = input[i] as string;
    if (char !== '\\') {
      out += char;
      continue;
    }
    const next = input[i + 1];
    if (next === undefined) {
      throw new Error(`Invalid Unicode escape at position ${i + 1}: a backslash cannot end the input. ${ESCAPE_LABEL}`);
    }
    if (next === '\\') {
      out += '\\';
      i += 1;
      continue;
    }
    if (next !== 'u') {
      throw new Error(`Invalid Unicode escape at position ${i + 1}: "\\${next}". ${ESCAPE_LABEL}`);
    }
    if (input[i + 2] === '{') {
      const close = input.indexOf('}', i + 3);
      if (close === -1) {
        throw new Error(`Invalid Unicode escape at position ${i + 1}: missing closing brace. ${ESCAPE_LABEL}`);
      }
      const hex = input.slice(i + 3, close);
      if (!/^[0-9a-fA-F]{1,6}$/.test(hex)) {
        throw new Error(`Invalid Unicode escape at position ${i + 1}: "\\u{${hex}}". ${ESCAPE_LABEL}`);
      }
      const codePoint = parseInt(hex, 16);
      if (codePoint > 0x10ffff || (codePoint >= 0xd800 && codePoint <= 0xdfff)) {
        throw new Error(`Invalid Unicode code point at position ${i + 1}: U+${hex.toUpperCase()}.`);
      }
      out += String.fromCodePoint(codePoint);
      i = close;
    } else {
      const hex = input.slice(i + 2, i + 6);
      if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
        throw new Error(`Invalid Unicode escape at position ${i + 1}. ${ESCAPE_LABEL}`);
      }
      out += String.fromCharCode(parseInt(hex, 16));
      i += 5;
    }
  }
  return out;
}
