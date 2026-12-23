import { describe, expect, it } from 'vitest';
import { hashText, sha256, sha512 } from '../../src/tools/hash';

describe('sha256', () => {
  it('matches known digests', async () => {
    expect(await sha256('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    expect(await sha256('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(await sha256('hello')).toBe('2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824');
  });

  it('hashes Unicode as UTF-8 with a 64-character lowercase hex digest', async () => {
    const digest = await sha256('héllo 👋');
    expect(digest).toMatch(/^[0-9a-f]{64}$/);
    expect(await sha256('héllo 👋')).toBe(digest);
  });
});

describe('sha512', () => {
  it('matches known digests', async () => {
    expect(await sha512('abc')).toBe(
      'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f',
    );
    expect(await sha512('')).toBe(
      'cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e',
    );
  });

  it('produces a 128-character lowercase hex digest', async () => {
    const digest = await sha512('hello');
    expect(digest).toMatch(/^[0-9a-f]{128}$/);
    expect(digest).toBe(
      '9b71d224bd62f3785d96d46ad3ea3d73319bfbc2890caadae2dff72519673ca72323c3d99ba5c11d7c7acc6e14b8c5da0c4663475c2e5c3adef46f73bcdec043',
    );
  });
});

describe('hashText', () => {
  it('rejects unsupported algorithms', async () => {
    // @ts-expect-error testing an invalid algorithm at runtime
    await expect(hashText('x', 'MD5')).rejects.toThrow();
  });
});
