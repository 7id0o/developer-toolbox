/** Encode UTF-8 text as 8-bit binary groups separated by spaces. */
export function encodeBinary(text: string): string {
  const groups: string[] = [];
  for (const byte of new TextEncoder().encode(text)) {
    groups.push(byte.toString(2).padStart(8, '0'));
  }
  return groups.join(' ');
}

/** Decode binary (8-bit groups, whitespace optional) back to UTF-8 text. */
export function decodeBinary(input: string): string {
  const cleaned = input.replace(/\s+/g, '').replace(/^0b/i, '');
  if (cleaned === '') return '';
  if (!/^[01]+$/.test(cleaned)) {
    throw new Error('Invalid binary input. Use only 0 and 1.');
  }
  if (cleaned.length % 8 !== 0) {
    throw new Error('Invalid binary input. The number of bits must be a multiple of 8 (one byte per character).');
  }
  const bytes = new Uint8Array(cleaned.length / 8);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(cleaned.slice(i * 8, i * 8 + 8), 2);
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('Decoded bytes are not valid UTF-8 text.');
  }
}
