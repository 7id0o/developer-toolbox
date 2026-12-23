/** Escape text as a JSON string literal and decode JSON string literals back to text. */

function decodeLiteral(literal: string): string {
  try {
    const parsed: unknown = JSON.parse(literal);
    if (typeof parsed !== 'string') throw new Error('not a string');
    return parsed;
  } catch {
    throw new Error('Invalid JSON string literal. Use escapes such as \\" and \\n, or wrap the text in double quotes.');
  }
}

/** Encode text as a quoted JSON string, including the surrounding double quotes. */
export function escapeJsonString(text: string): string {
  return JSON.stringify(text);
}

/** Decode a quoted JSON string literal, or raw escaped text without the outer quotes. */
export function unescapeJsonString(input: string): string {
  const trimmed = input.trim();
  if (trimmed === '') return '';
  if (trimmed.startsWith('"')) return decodeLiteral(trimmed);
  return decodeLiteral(`"${trimmed}"`);
}
