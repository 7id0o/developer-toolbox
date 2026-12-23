export interface SubnetInfo {
  input: string;
  address: string;
  prefix: number;
  network: string;
  broadcast: string;
  netmask: string;
  wildcard: string;
  firstHost: string;
  lastHost: string;
  totalAddresses: number;
  usableHosts: number;
  isPrivate: boolean;
}

function parseIpv4(input: string): number {
  const parts = input.trim().split('.');
  if (parts.length !== 4) {
    throw new Error(`Invalid IPv4 address "${input.trim()}". Use four numbers from 0 to 255, for example 192.168.1.10.`);
  }
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part) || Number(part) > 255) {
      throw new Error(`Invalid IPv4 address "${input.trim()}". Use four numbers from 0 to 255, for example 192.168.1.10.`);
    }
    value = value * 256 + Number(part);
  }
  return value >>> 0;
}

function formatIpv4(value: number): string {
  return [24, 16, 8, 0].map((shift) => (value >>> shift) & 255).join('.');
}

/** Parse an IPv4 CIDR value and calculate its network details. */
export function calculateSubnet(input: string): SubnetInfo {
  const trimmed = input.trim();
  if (trimmed === '') throw new Error('Input is empty. Enter a CIDR value, for example 192.168.1.10/24.');
  const parts = trimmed.split('/');
  if (parts.length !== 2) {
    throw new Error('Enter an IPv4 CIDR value with a prefix length, for example 192.168.1.10/24.');
  }
  const [ipPart = '', prefixPart = ''] = parts as [string, string];
  const address = parseIpv4(ipPart);
  if (!/^\d{1,2}$/.test(prefixPart) || Number(prefixPart) > 32) {
    throw new Error('Prefix length must be a whole number from 0 to 32, for example /24.');
  }
  const prefix = Number(prefixPart);
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const wildcard = (~mask) >>> 0;
  const network = (address & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const totalAddresses = 2 ** (32 - prefix);
  let firstHost = network;
  let lastHost = broadcast;
  let usableHosts = totalAddresses;
  if (prefix <= 30) {
    firstHost = (network + 1) >>> 0;
    lastHost = (broadcast - 1) >>> 0;
    usableHosts = totalAddresses - 2;
  }
  const firstOctet = (address >>> 24) & 255;
  const secondOctet = (address >>> 16) & 255;
  const isPrivate =
    firstOctet === 10 ||
    (firstOctet === 172 && secondOctet >= 16 && secondOctet <= 31) ||
    (firstOctet === 192 && secondOctet === 168);
  return {
    input: trimmed,
    address: formatIpv4(address),
    prefix,
    network: formatIpv4(network),
    broadcast: formatIpv4(broadcast),
    netmask: formatIpv4(mask),
    wildcard: formatIpv4(wildcard),
    firstHost: formatIpv4(firstHost),
    lastHost: formatIpv4(lastHost),
    totalAddresses,
    usableHosts,
    isPrivate,
  };
}

export function formatSubnet(info: SubnetInfo): string {
  const lines = [
    `CIDR: ${info.network}/${info.prefix}`,
    `Address: ${info.address}`,
    `Network: ${info.network}`,
    `Broadcast: ${info.broadcast}`,
    `Netmask: ${info.netmask}`,
    `Wildcard: ${info.wildcard}`,
    `Host range: ${info.firstHost} - ${info.lastHost}`,
    `Total addresses: ${info.totalAddresses}`,
    `Usable hosts: ${info.usableHosts}`,
    `Private range: ${info.isPrivate ? 'yes' : 'no'}`,
  ];
  if (info.prefix === 31) lines.push('Note: a /31 has two usable addresses under RFC 3021.');
  if (info.prefix === 32) lines.push('Note: a /32 is a single host address.');
  return lines.join('\n');
}
