export type HashAlgorithm = 'SHA-256' | 'SHA-512';

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Hash text with the browser Web Crypto API. Returns a lowercase hex digest. */
export async function hashText(text: string, algorithm: HashAlgorithm): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('The Web Crypto API is not available in this browser. Use a modern browser over HTTPS or localhost.');
  }
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest(algorithm, data);
  return toHex(digest);
}

export function sha256(text: string): Promise<string> {
  return hashText(text, 'SHA-256');
}

export function sha512(text: string): Promise<string> {
  return hashText(text, 'SHA-512');
}
