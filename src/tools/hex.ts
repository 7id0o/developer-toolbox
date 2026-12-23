/** Encode UTF-8 text as lowercase hexadecimal. */
export function encodeHex(text: string): string {
  let out = '';
  for (const byte of new TextEncoder().encode(text)) {
    out += byte.toString(16).padStart(2, '0');
  }
  return out;
}

/** Decode hexadecimal (with optional spaces or a 0x prefix) back to UTF-8 text. */
export function decodeHex(input: string): string {
  const cleaned = input.replace(/\s+/g, '').replace(/^0x/i, '');
  if (cleaned === '') return '';
  if (!/^[0-9a-fA-F]+$/.test(cleaned)) {
    throw new Error('Invalid hexadecimal input. Use only 0-9 and a-f.');
  }
  if (cleaned.length % 2 !== 0) {
    throw new Error('Invalid hexadecimal input. An even number of hex digits is required.');
  }
  const bytes = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(cleaned.slice(i * 2, i * 2 + 2), 16);
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('Decoded bytes are not valid UTF-8 text.');
  }
}
