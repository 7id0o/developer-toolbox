import { describe, expect, it } from 'vitest';
import { decodeJwt, formatJwt } from '../../src/tools/jwt';

const encodePart = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
const header = encodePart({ alg: 'HS256', typ: 'JWT' });
const payload = encodePart({ sub: '1234567890', name: 'Ada', iat: 1699990000, exp: 1700000000 });

describe('decodeJwt', () => {
  it('decodes the header, payload and signature', () => {
    const decoded = decodeJwt(`${header}.${payload}.c2ln`, 1699995000 * 1000);
    expect(decoded.header).toEqual({ alg: 'HS256', typ: 'JWT' });
    expect(decoded.payload).toMatchObject({ sub: '1234567890', name: 'Ada' });
    expect(decoded.signature).toBe('c2ln');
    expect(decoded.expiresAt).toBe('2023-11-14T22:13:20.000Z');
    expect(decoded.issuedAt).toBe('2023-11-14T19:26:40.000Z');
    expect(decoded.isExpired).toBe(false);
  });

  it('reports expired tokens and accepts an empty signature', () => {
    const decoded = decodeJwt(`${header}.${payload}.`, 1700000000 * 1000);
    expect(decoded.isExpired).toBe(true);
    expect(decoded.signature).toBe('');
    expect(formatJwt(decoded)).toContain('expired');
  });

  it('handles tokens without expiry claims', () => {
    const decoded = decodeJwt(`${header}.${encodePart({ sub: 'x' })}.sig`);
    expect(decoded.expiresAt).toBeNull();
    expect(decoded.isExpired).toBeNull();
    expect(decoded.issuedAt).toBeNull();
  });

  it('rejects empty, malformed and non-JSON parts', () => {
    expect(() => decodeJwt('')).toThrow(/Input is empty/);
    expect(() => decodeJwt('abc.def')).toThrow(/three parts/);
    expect(() => decodeJwt(`${Buffer.from('not json').toString('base64url')}.${payload}.sig`)).toThrow(/not valid JSON/);
    expect(() => decodeJwt('not-json.abc.sig')).toThrow(/not valid Base64URL/);
    expect(() => decodeJwt(`${encodePart([1, 2])}.${payload}.sig`)).toThrow(/must be a JSON object/);
    expect(() => decodeJwt(`${header}..sig`)).toThrow(/payload is empty/);
    expect(() => decodeJwt(`${header}.${payload}.bad sig!`)).toThrow(/signature is not valid Base64URL/);
  });

  it('formats a readable warning for the CLI', () => {
    const text = formatJwt(decodeJwt(`${header}.${payload}.c2ln`, 1699995000 * 1000));
    expect(text).toContain('"alg": "HS256"');
    expect(text).toContain('Signature (not verified): c2ln');
    expect(text).toContain('Expires: 2023-11-14T22:13:20.000Z (not expired)');
    expect(text).toContain('signature was not verified');
  });
});
