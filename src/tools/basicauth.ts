/** Build and inspect HTTP Basic Authorization values. */

import { decodeBase64, encodeBase64 } from './base64';

/** Turn "username:password" into an Authorization header and Base64 token. */
export function encodeBasicAuth(input: string): string {
  const credentials = input.trim();
  if (credentials === '') throw new Error('Enter credentials as username:password, for example: ada:secret.');
  const colon = credentials.indexOf(':');
  if (colon === -1) throw new Error('Credentials need a colon between the username and password, for example: ada:secret.');
  if (colon === 0) throw new Error('Username is empty. Use username:password, for example: ada:secret.');
  const token = encodeBase64(credentials);
  return [`Authorization: Basic ${token}`, `Base64: ${token}`].join('\n');
}

/** Decode an Authorization header, Basic value or raw Base64 token into username and password. */
export function decodeBasicAuth(input: string): string {
  const trimmed = input.trim();
  if (trimmed === '') throw new Error('Enter a Basic Authorization header or Base64 token.');
  const lines = trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '');
  let token = lines[0] ?? '';
  if (!/^authorization\s*:/i.test(token) && !/^basic(?:\s+|$)/i.test(token)) {
    const baseLine = lines.find((line) => /^base64\s*:/i.test(line));
    if (baseLine) token = baseLine.replace(/^base64\s*:\s*/i, '');
  }
  const header = /^authorization\s*:\s*/i.exec(token);
  if (header) {
    token = token.slice(header[0].length).trim();
    if (!/^basic(?:\s+|$)/i.test(token)) {
      throw new Error('Authorization header is not Basic. Expected "Authorization: Basic <token>".');
    }
    token = token.replace(/^basic\s*/i, '');
  } else if (/^basic(?:\s+|$)/i.test(token)) {
    token = token.replace(/^basic\s*/i, '');
  }
  const decoded = decodeBase64(token);
  const colon = decoded.indexOf(':');
  if (colon === -1) throw new Error('Decoded value is not username:password. It has no colon.');
  return [`Username: ${decoded.slice(0, colon)}`, `Password: ${decoded.slice(colon + 1)}`].join('\n');
}
