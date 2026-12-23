export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Build a UUID v4 string from 16 random bytes. */
export function uuidFromBytes(bytes: Uint8Array): string {
  if (bytes.length !== 16) throw new Error('uuidFromBytes needs exactly 16 bytes.');
  const b = Uint8Array.from(bytes);
  b[6] = ((b[6] ?? 0) & 0x0f) | 0x40; // version 4
  b[8] = ((b[8] ?? 0) & 0x3f) | 0x80; // RFC 4122 variant
  const hex = Array.from(b, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function randomBytes16(): Uint8Array {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return bytes;
}

/** Generate one UUID v4 using the platform CSPRNG. */
export function generateUuid(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return uuidFromBytes(randomBytes16());
}

export function isValidUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export const MAX_UUID_COUNT = 100;

/** Generate 1..100 UUID v4 values. */
export function generateUuids(count: number): string[] {
  if (!Number.isInteger(count) || count < 1 || count > MAX_UUID_COUNT) {
    throw new Error(`Count must be a whole number from 1 to ${MAX_UUID_COUNT}.`);
  }
  return Array.from({ length: count }, () => generateUuid());
}
