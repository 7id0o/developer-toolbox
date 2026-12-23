const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
};

/** Escape the five HTML-sensitive characters. */
export function escapeHtml(input: string): string {
  return input.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

/**
 * Decode named entities (amp, lt, gt, quot, apos, nbsp) and numeric references.
 * Throws on unknown named entities and invalid numeric references.
 */
export function unescapeHtml(input: string): string {
  return input.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]+);/gi, (entity, body: string) => {
    if (body.startsWith('#')) {
      const isHex = body[1] === 'x' || body[1] === 'X';
      const digits = body.slice(isHex ? 2 : 1);
      const codePoint = parseInt(digits, isHex ? 16 : 10);
      if (!Number.isFinite(codePoint) || codePoint < 0 || codePoint > 0x10ffff || (codePoint >= 0xd800 && codePoint <= 0xdfff)) {
        throw new Error(`Invalid numeric HTML entity: ${entity}`);
      }
      return String.fromCodePoint(codePoint);
    }
    const value = NAMED_ENTITIES[body.toLowerCase()];
    if (value === undefined) {
      throw new Error(`Unknown HTML entity: ${entity}`);
    }
    return value;
  });
}
