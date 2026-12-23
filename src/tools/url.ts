/** Encode a string for safe use in a URL component. */
export function encodeUrlComponent(input: string): string {
  try {
    return encodeURIComponent(input);
  } catch {
    throw new Error('Input contains an unpaired surrogate character and cannot be URL-encoded.');
  }
}

/** Decode a URL component. Throws on malformed percent-encoding. */
export function decodeUrlComponent(input: string): string {
  try {
    return decodeURIComponent(input);
  } catch {
    throw new Error('Invalid URL-encoded input. Check for incomplete or malformed % sequences (for example "%E0%A4%A").');
  }
}
