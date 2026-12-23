/** RFC 4648 Base32 encoding and decoding for UTF-8 text. */

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const MAX_LENGTH = 10_000_000;

function encodeBytes(bytes: Uint8Array): string {
  let output = '';
  let buffer = 0;
  let bits = 0;
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      output += ALPHABET[(buffer >>> bits) & 31];
    }
    buffer &= bits === 0 ? 0 : (1 << bits) - 1;
  }
  if (bits > 0) {
    output += ALPHABET[(buffer << (5 - bits)) & 31];
  }
  while (output.length % 8 !== 0) output += '=';
  return output;
}

function decodeBytes(data: string): Uint8Array {
  const bytes: number[] = [];
  let buffer = 0;
  let bits = 0;
  for (const char of data) {
    const index = ALPHABET.indexOf(char);
    if (index === -1) {
      throw new Error('Invalid Base32 input. Use only A-Z, 2-7 and optional = padding.');
    }
    buffer = (buffer << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >>> bits) & 0xff);
      buffer &= bits === 0 ? 0 : (1 << bits) - 1;
    }
  }
  if (buffer !== 0) {
    throw new Error('Invalid Base32 input. The padding bits must be zero.');
  }
  return new Uint8Array(bytes);
}

/** Encode UTF-8 text as padded uppercase Base32. */
export function encodeBase32(text: string): string {
  if (text.length > MAX_LENGTH) {
    throw new Error('Input is too large to encode (limit: 10,000,000 characters).');
  }
  return encodeBytes(new TextEncoder().encode(text));
}

/** Decode Base32 text to UTF-8. Lowercase, spaces and missing padding are accepted. */
export function decodeBase32(input: string): string {
  const cleaned = input.replace(/\s+/g, '').toUpperCase();
  if (cleaned === '') return '';
  if (cleaned.length > MAX_LENGTH) {
    throw new Error('Input is too large to decode (limit: 10,000,000 characters).');
  }
  if (!/^[A-Z2-7]*={0,6}$/.test(cleaned)) {
    throw new Error('Invalid Base32 input. Use only A-Z, 2-7 and optional = padding at the end.');
  }
  const data = cleaned.replace(/=+$/, '');
  const padding = cleaned.length - data.length;
  if (padding > 0 && cleaned.length % 8 !== 0) {
    throw new Error('Invalid Base32 padding. Padded input must be a multiple of 8 characters.');
  }
  const remainder = data.length % 8;
  if (remainder === 1 || remainder === 3 || remainder === 6) {
    throw new Error('Invalid Base32 length. The number of data characters cannot be 1, 3 or 6 more than a multiple of 8.');
  }
  const bytes = decodeBytes(data);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('Decoded bytes are not valid UTF-8 text.');
  }
}
