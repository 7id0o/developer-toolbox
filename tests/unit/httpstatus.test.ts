import { describe, expect, it } from 'vitest';
import { listHttpStatuses, lookupHttpStatus } from '../../src/tools/httpstatus';

describe('lookupHttpStatus', () => {
  it('returns known status codes', () => {
    expect(lookupHttpStatus(200)).toMatchObject({ code: 200, title: 'OK', category: 'Success' });
    expect(lookupHttpStatus('404')).toMatchObject({ code: 404, title: 'Not Found', category: 'Client error' });
    expect(lookupHttpStatus(' 503 ')).toMatchObject({ code: 503, title: 'Service Unavailable', category: 'Server error' });
  });

  it('formats a plain-text description', () => {
    const info = lookupHttpStatus(301);
    expect(info.text).toBe('301 Moved Permanently\nThe resource was moved to the URL in the Location header.\nCategory: Redirection');
  });

  it('rejects malformed and unknown codes', () => {
    expect(() => lookupHttpStatus('')).toThrow(/three-digit/);
    expect(() => lookupHttpStatus('abc')).toThrow(/three-digit/);
    expect(() => lookupHttpStatus('99')).toThrow(/three-digit/);
    expect(() => lookupHttpStatus('999')).toThrow(/Unknown HTTP status code/);
    expect(() => lookupHttpStatus('299')).toThrow(/Unknown HTTP status code/);
  });
});

describe('listHttpStatuses', () => {
  it('returns a sorted list of standard codes', () => {
    const all = listHttpStatuses();
    expect(all.length).toBeGreaterThan(50);
    expect(all[0]?.code).toBe(100);
    expect(all.map((item) => item.code)).toEqual([...all.map((item) => item.code)].sort((a, b) => a - b));
    expect(all.some((item) => item.code === 418)).toBe(true);
  });
});
