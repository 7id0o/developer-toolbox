export type HmacAlgorithm = 'SHA-256' | 'SHA-512';

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Create an HMAC signature and return its lowercase hex digest. */
export async function createHmac(text: string, secret: string, algorithm: HmacAlgorithm = 'SHA-256'): Promise<string> {
  if (secret === '') throw new Error('Secret key is empty. Enter a secret key first.');
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('The Web Crypto API is not available here. Use a modern browser over HTTPS or localhost, or Node.js 20 or newer.');
  }
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: algorithm }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(text));
  return toHex(signature);
}
