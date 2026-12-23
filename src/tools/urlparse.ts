export interface UrlParam {
  key: string;
  value: string;
}

export interface ParsedUrl {
  href: string;
  protocol: string;
  username: string;
  password: string;
  hostname: string;
  port: string;
  origin: string;
  pathname: string;
  search: string;
  hash: string;
  params: UrlParam[];
}

/** Parse an absolute URL and split its query string into decoded key/value pairs. */
export function parseUrl(input: string): ParsedUrl {
  const trimmed = input.trim();
  if (trimmed === '') throw new Error('Input is empty. Enter a URL, for example https://example.com/path?x=1.');
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    throw new Error('Invalid URL. Include the protocol, for example https://example.com/path?x=1.');
  }
  const params: UrlParam[] = [];
  for (const [key, value] of url.searchParams.entries()) params.push({ key, value });
  return {
    href: url.href,
    protocol: url.protocol,
    username: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    hostname: url.hostname,
    port: url.port,
    origin: url.origin,
    pathname: url.pathname,
    search: url.search,
    hash: url.hash,
    params,
  };
}

/** Plain-text breakdown of a parsed URL, used by both the web app and the CLI. */
export function formatParsedUrl(parsed: ParsedUrl): string {
  const lines = [
    `URL: ${parsed.href}`,
    `Protocol: ${parsed.protocol}`,
    `Host: ${parsed.hostname}`,
    `Port: ${parsed.port || '(default)'}`,
    `Origin: ${parsed.origin}`,
    `Path: ${parsed.pathname}`,
    `Query: ${parsed.search || '(none)'}`,
    `Fragment: ${parsed.hash || '(none)'}`,
  ];
  if (parsed.username !== '' || parsed.password !== '') {
    lines.push(`Username: ${parsed.username || '(none)'}`, `Password: ${parsed.password || '(none)'}`);
  }
  if (parsed.params.length === 0) {
    lines.push('Query parameters: (none)');
  } else {
    lines.push('Query parameters:');
    for (const { key, value } of parsed.params) lines.push(`  ${key} = ${value}`);
  }
  return lines.join('\n');
}
