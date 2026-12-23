import { decodeBase64Url } from './base64url';

export interface JwtDecoded {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  expiresAt: string | null;
  issuedAt: string | null;
  isExpired: boolean | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function decodePart(part: string, name: string): Record<string, unknown> {
  if (part === '') throw new Error(`Invalid JWT: the ${name} is empty.`);
  let text: string;
  try {
    text = decodeBase64Url(part);
  } catch {
    throw new Error(`Invalid JWT: the ${name} is not valid Base64URL.`);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(`Invalid JWT: the ${name} is not valid JSON.`);
  }
  if (!isRecord(parsed)) throw new Error(`Invalid JWT: the ${name} must be a JSON object.`);
  return parsed;
}

function numericDate(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function toIso(seconds: number | null): string | null {
  if (seconds === null) return null;
  const date = new Date(seconds * 1000);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/**
 * Decode a JWT and read its claims. This does NOT verify the signature.
 * `now` is in milliseconds since the Unix epoch.
 */
export function decodeJwt(token: string, now: number = Date.now()): JwtDecoded {
  const trimmed = token.trim();
  if (trimmed === '') throw new Error('Input is empty. Paste a JWT first.');
  const parts = trimmed.split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid JWT: a JWT must have three parts separated by dots (header.payload.signature).');
  }
  const [headerPart, payloadPart, signaturePart] = parts as [string, string, string];
  const header = decodePart(headerPart, 'header');
  const payload = decodePart(payloadPart, 'payload');
  if (signaturePart !== '' && !/^[A-Za-z0-9_-]+$/.test(signaturePart)) {
    throw new Error('Invalid JWT: the signature is not valid Base64URL.');
  }
  const exp = numericDate(payload.exp);
  const iat = numericDate(payload.iat);
  return {
    header,
    payload,
    signature: signaturePart,
    expiresAt: toIso(exp),
    issuedAt: toIso(iat),
    isExpired: exp === null ? null : now >= exp * 1000,
  };
}

/** Human-readable decoding for the terminal. */
export function formatJwt(decoded: JwtDecoded): string {
  const lines = [
    'Header:',
    JSON.stringify(decoded.header, null, 2),
    '',
    'Payload:',
    JSON.stringify(decoded.payload, null, 2),
    '',
    `Signature (not verified): ${decoded.signature || '(empty)'}`,
  ];
  if (decoded.expiresAt !== null) {
    lines.push(`Expires: ${decoded.expiresAt}${decoded.isExpired ? ' (expired)' : ' (not expired)'}`);
  }
  if (decoded.issuedAt !== null) lines.push(`Issued at: ${decoded.issuedAt}`);
  lines.push('', 'Note: the signature was not verified. Do not trust these claims until your server verifies the token.');
  return lines.join('\n');
}
