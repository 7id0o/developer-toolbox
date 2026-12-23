const MAX_BASE64URL_LENGTH = 10_000_000;

function bytesToBinary(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return binary;
}

/** UTF-8 safe Base64URL encoding without padding (RFC 4648 section 5). */
export function encodeBase64Url(text: string): string {
  if (text.length > MAX_BASE64URL_LENGTH) {
    throw new Error('Input is too large to encode (limit: 10,000,000 characters).');
  }
  const bytes = new TextEncoder().encode(text);
  return btoa(bytesToBinary(bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Decode Base64URL (padding optional) to UTF-8 text. Throws on invalid input. */
export function decodeBase64Url(input: string): string {
  const cleaned = input.replace(/\s+/g, '');
  if (cleaned === '') return '';
  if (cleaned.length > MAX_BASE64URL_LENGTH) {
    throw new Error('Input is too large to decode (limit: 10,000,000 characters).');
  }
  if (!/^[A-Za-z0-9_-]*={0,2}$/.test(cleaned) || cleaned.length % 4 === 1) {
    throw new Error('Invalid Base64URL input. Use only A-Z, a-z, 0-9, - and _ (with optional = padding at the end).');
  }
  const standard = cleaned.replace(/=+$/, '').replace(/-/g, '+').replace(/_/g, '/');
  const padded = standard + '='.repeat((4 - (standard.length % 4)) % 4);
  let binary: string;
  try {
    binary = atob(padded);
  } catch {
    throw new Error('Invalid Base64URL input. The value could not be decoded.');
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('Decoded bytes are not valid UTF-8 text.');
  }
}
