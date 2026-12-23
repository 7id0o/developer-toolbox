import { describe, expect, it } from 'vitest';
import { calculateSubnet, formatSubnet } from '../../src/tools/subnet';

describe('calculateSubnet', () => {
  it('calculates a typical /24 network', () => {
    const info = calculateSubnet('192.168.1.10/24');
    expect(info).toMatchObject({
      address: '192.168.1.10',
      prefix: 24,
      network: '192.168.1.0',
      broadcast: '192.168.1.255',
      netmask: '255.255.255.0',
      wildcard: '0.0.0.255',
      firstHost: '192.168.1.1',
      lastHost: '192.168.1.254',
      totalAddresses: 256,
      usableHosts: 254,
      isPrivate: true,
    });
  });

  it('handles /0, large networks and non-octet boundaries', () => {
    const all = calculateSubnet('10.20.30.40/0');
    expect(all).toMatchObject({ network: '0.0.0.0', broadcast: '255.255.255.255', netmask: '0.0.0.0', totalAddresses: 2 ** 32, usableHosts: 2 ** 32 - 2 });
    const small = calculateSubnet('172.16.5.130/26');
    expect(small).toMatchObject({
      network: '172.16.5.128',
      broadcast: '172.16.5.191',
      netmask: '255.255.255.192',
      wildcard: '0.0.0.63',
      firstHost: '172.16.5.129',
      lastHost: '172.16.5.190',
      totalAddresses: 64,
      usableHosts: 62,
    });
  });

  it('handles /31 and /32 host addresses', () => {
    const pointToPoint = calculateSubnet('203.0.113.4/31');
    expect(pointToPoint).toMatchObject({ network: '203.0.113.4', broadcast: '203.0.113.5', firstHost: '203.0.113.4', lastHost: '203.0.113.5', usableHosts: 2 });
    const single = calculateSubnet('8.8.8.8/32');
    expect(single).toMatchObject({ network: '8.8.8.8', broadcast: '8.8.8.8', usableHosts: 1, totalAddresses: 1, isPrivate: false, firstHost: '8.8.8.8', lastHost: '8.8.8.8' });
    expect(formatSubnet(single)).toContain('single host address');
  });

  it('classifies private ranges', () => {
    expect(calculateSubnet('10.0.0.1/8').isPrivate).toBe(true);
    expect(calculateSubnet('172.31.255.1/16').isPrivate).toBe(true);
    expect(calculateSubnet('172.32.0.1/16').isPrivate).toBe(false);
    expect(calculateSubnet('192.168.0.1/24').isPrivate).toBe(true);
    expect(calculateSubnet('192.169.0.1/24').isPrivate).toBe(false);
  });

  it('rejects missing or invalid values', () => {
    expect(() => calculateSubnet('')).toThrow(/Input is empty/);
    expect(() => calculateSubnet('192.168.1.1')).toThrow(/CIDR value with a prefix/);
    expect(() => calculateSubnet('192.168.1.256/24')).toThrow(/Invalid IPv4/);
    expect(() => calculateSubnet('192.168.1/24')).toThrow(/Invalid IPv4/);
    expect(() => calculateSubnet('192.168.1.1/33')).toThrow(/Prefix length/);
    expect(() => calculateSubnet('192.168.1.1/abc')).toThrow(/Prefix length/);
  });

  it('formats all details', () => {
    const text = formatSubnet(calculateSubnet('192.168.1.10/24'));
    expect(text).toContain('CIDR: 192.168.1.0/24');
    expect(text).toContain('Broadcast: 192.168.1.255');
    expect(text).toContain('Usable hosts: 254');
  });
});
