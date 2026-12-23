const MAX_BASE64_LENGTH = 10_000_000;

function bytesToBinary(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return binary;
}

/** UTF-8 safe Base64 encoding. */
export function encodeBase64(text: string): string {
  if (text.length > MAX_BASE64_LENGTH) {
    throw new Error('Input is too large to encode (limit: 10,000,000 characters).');
  }
  const bytes = new TextEncoder().encode(text);
  return btoa(bytesToBinary(bytes));
}

/** UTF-8 safe Base64 decoding. Throws on invalid input. */
export function decodeBase64(input: string): string {
  const cleaned = input.replace(/\s+/g, '');
  if (cleaned === '') return '';
  if (cleaned.length > MAX_BASE64_LENGTH) {
    throw new Error('Input is too large to decode (limit: 10,000,000 characters).');
  }
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(cleaned) || cleaned.length % 4 === 1) {
    throw new Error('Invalid Base64 input. Use only A-Z, a-z, 0-9, +, / and up to two = characters at the end.');
  }
  const padded = cleaned + '='.repeat((4 - (cleaned.length % 4)) % 4);
  let binary: string;
  try {
    binary = atob(padded);
  } catch {
    throw new Error('Invalid Base64 input. The value could not be decoded.');
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('Decoded bytes are not valid UTF-8 text.');
  }
}

