interface StatusEntry {
  title: string;
  description: string;
}

const STATUSES: Record<number, StatusEntry> = {
  100: { title: 'Continue', description: 'The server has received the request headers. The client can send the body.' },
  101: { title: 'Switching Protocols', description: 'The server agrees to switch to the protocol requested by the client.' },
  102: { title: 'Processing', description: 'The server has received and is processing the request, but no response is available yet.' },
  103: { title: 'Early Hints', description: 'The server sends early hints so the client can start preloading resources.' },
  200: { title: 'OK', description: 'The request succeeded.' },
  201: { title: 'Created', description: 'The request succeeded and a new resource was created.' },
  202: { title: 'Accepted', description: 'The request was accepted for processing, but processing is not complete.' },
  203: { title: 'Non-Authoritative Information', description: 'The response came from a third party, not the origin server.' },
  204: { title: 'No Content', description: 'The request succeeded and the response has no body.' },
  205: { title: 'Reset Content', description: 'The request succeeded. The client should reset the document view.' },
  206: { title: 'Partial Content', description: 'The server is sending only part of the resource, as requested by a Range header.' },
  207: { title: 'Multi-Status', description: 'The response body contains status information for multiple resources.' },
  208: { title: 'Already Reported', description: 'Members of a WebDAV bindings were already enumerated in an earlier response.' },
  226: { title: 'IM Used', description: 'The server fulfilled the request with a delta encoding of the resource.' },
  300: { title: 'Multiple Choices', description: 'The request has more than one possible response.' },
  301: { title: 'Moved Permanently', description: 'The resource was moved to the URL in the Location header.' },
  302: { title: 'Found', description: 'The resource is temporarily at the URL in the Location header.' },
  303: { title: 'See Other', description: 'The response can be found at another URL, and the client should use GET to fetch it.' },
  304: { title: 'Not Modified', description: 'The cached resource is still valid and the client does not need a new copy.' },
  307: { title: 'Temporary Redirect', description: 'The resource is temporarily at another URL. The request method must not change.' },
  308: { title: 'Permanent Redirect', description: 'The resource moved permanently. The request method must not change.' },
  400: { title: 'Bad Request', description: 'The server cannot process the request because the client sent invalid syntax.' },
  401: { title: 'Unauthorized', description: 'The client must authenticate itself to get the requested response.' },
  402: { title: 'Payment Required', description: 'Reserved for future use. Payment may be required to access the resource.' },
  403: { title: 'Forbidden', description: 'The client does not have access rights to the resource.' },
  404: { title: 'Not Found', description: 'The server cannot find the requested resource.' },
  405: { title: 'Method Not Allowed', description: 'The request method is known, but the target resource does not support it.' },
  406: { title: 'Not Acceptable', description: 'The server cannot produce a response that matches the client Accept headers.' },
  407: { title: 'Proxy Authentication Required', description: 'The client must first authenticate with the proxy.' },
  408: { title: 'Request Timeout', description: 'The server timed out waiting for the client request.' },
  409: { title: 'Conflict', description: 'The request conflicts with the current state of the target resource.' },
  410: { title: 'Gone', description: 'The resource is no longer available and will not be available again.' },
  411: { title: 'Length Required', description: 'The request is missing the Content-Length header.' },
  412: { title: 'Precondition Failed', description: 'A condition in the request headers was not met.' },
  413: { title: 'Content Too Large', description: 'The request body is larger than the server is willing to process.' },
  414: { title: 'URI Too Long', description: 'The requested URI is longer than the server can process.' },
  415: { title: 'Unsupported Media Type', description: 'The request body format is not supported by the server.' },
  416: { title: 'Range Not Satisfiable', description: 'The requested byte range cannot be served.' },
  417: { title: 'Expectation Failed', description: 'The server cannot meet the expectations in the Expect request header.' },
  418: { title: "I'm a teapot", description: 'An April Fools joke from RFC 2324. Often used by developers as a custom test response.' },
  421: { title: 'Misdirected Request', description: 'The request was sent to a server that cannot produce a response for it.' },
  422: { title: 'Unprocessable Content', description: 'The request was well-formed, but the server could not process its instructions.' },
  423: { title: 'Locked', description: 'The target resource is locked.' },
  424: { title: 'Failed Dependency', description: 'The request failed because a previous request it depended on failed.' },
  425: { title: 'Too Early', description: 'The server is not willing to process a request that might be replayed.' },
  426: { title: 'Upgrade Required', description: 'The client must switch to a different protocol.' },
  428: { title: 'Precondition Required', description: 'The server requires the request to be conditional.' },
  429: { title: 'Too Many Requests', description: 'The client has sent too many requests in a given time.' },
  431: { title: 'Request Header Fields Too Large', description: 'The request headers are larger than the server is willing to process.' },
  451: { title: 'Unavailable For Legal Reasons', description: 'The resource is unavailable for legal reasons.' },
  500: { title: 'Internal Server Error', description: 'The server met an unexpected condition and could not complete the request.' },
  501: { title: 'Not Implemented', description: 'The server does not support the functionality needed to complete the request.' },
  502: { title: 'Bad Gateway', description: 'The server received an invalid response from an upstream server.' },
  503: { title: 'Service Unavailable', description: 'The server is not ready to handle the request, often because it is overloaded or in maintenance.' },
  504: { title: 'Gateway Timeout', description: 'The upstream server did not respond in time.' },
  505: { title: 'HTTP Version Not Supported', description: 'The HTTP version in the request is not supported by the server.' },
  506: { title: 'Variant Also Negotiates', description: 'The server has an internal configuration error in content negotiation.' },
  507: { title: 'Insufficient Storage', description: 'The server cannot store the representation needed to complete the request.' },
  508: { title: 'Loop Detected', description: 'The server detected an infinite loop while processing the request.' },
  510: { title: 'Not Extended', description: 'The server requires further extensions to the request to fulfil it.' },
  511: { title: 'Network Authentication Required', description: 'The client must authenticate to gain network access, for example on a captive portal.' },
};

const CATEGORIES: Record<number, string> = {
  1: 'Informational',
  2: 'Success',
  3: 'Redirection',
  4: 'Client error',
  5: 'Server error',
};

export interface HttpStatusInfo {
  code: number;
  title: string;
  description: string;
  category: string;
  text: string;
}

function makeInfo(code: number, entry: StatusEntry): HttpStatusInfo {
  const category = CATEGORIES[Math.floor(code / 100)] ?? 'Other';
  return {
    code,
    title: entry.title,
    description: entry.description,
    category,
    text: `${code} ${entry.title}\n${entry.description}\nCategory: ${category}`,
  };
}

/** Look up a three-digit HTTP status code. */
export function lookupHttpStatus(input: string | number): HttpStatusInfo {
  const raw = String(input).trim();
  if (!/^\d{3}$/.test(raw)) {
    throw new Error('Enter a three-digit HTTP status code, for example 404.');
  }
  const code = Number(raw);
  const entry = STATUSES[code];
  if (!entry) throw new Error(`Unknown HTTP status code: ${raw}.`);
  return makeInfo(code, entry);
}

/** All status codes in the built-in list, sorted by code. */
export function listHttpStatuses(): HttpStatusInfo[] {
  return Object.entries(STATUSES)
    .map(([code, entry]) => makeInfo(Number(code), entry))
    .sort((a, b) => a.code - b.code);
}
