import { useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { Message } from '../components/Message';
import { TextArea } from '../components/TextArea';
import { ToolHeader } from '../components/ToolHeader';
import { errorMessage } from '../lib/errors';
import { encodeBase64Url } from './base64url';
import { decodeJwt, type JwtDecoded } from './jwt';
import type { ToolProps } from './types';

function makeExampleToken(): string {
  const header = encodeBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = encodeBase64Url(
    JSON.stringify({ sub: '1234567890', name: 'Ada Lovelace', iat: 1700000000, exp: 1900000000 }),
  );
  return `${header}.${payload}.ZGVtby1zaWduYXR1cmU`;
}

export function JwtTool({ isFavorite, onToggleFavorite }: ToolProps) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<JwtDecoded | null>(null);
  const [error, setError] = useState('');

  const decode = (value: string) => {
    try {
      setResult(decodeJwt(value));
      setError('');
    } catch (err) {
      setResult(null);
      setError(errorMessage(err));
    }
  };

  const loadExample = () => {
    const token = makeExampleToken();
    setInput(token);
    decode(token);
  };

  const reset = () => {
    setInput('');
    setResult(null);
    setError('');
  };

  const expiry = result
    ? result.expiresAt === null
      ? 'No exp claim'
      : `${result.expiresAt} (${result.isExpired ? 'expired' : 'not expired'})`
    : '';

  return (
    <section className="tool-page">
      <ToolHeader
        title="JWT Decoder"
        description="Decode a JSON Web Token header, payload and claims. The signature is NOT verified."
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
      <Message kind="info">
        This tool only reads the token. It does not check the signature, so do not trust the claims until your server verifies the token.
      </Message>
      <TextArea
        id="jwt-input"
        label="JWT"
        value={input}
        onChange={setInput}
        placeholder="header.payload.signature"
        rows={4}
      />
      <div className="btn-row">
        <button type="button" className="btn btn-primary" onClick={() => decode(input)}>
          Decode
        </button>
        <button type="button" className="btn" onClick={loadExample}>
          Example
        </button>
        <button type="button" className="btn btn-ghost" onClick={reset}>
          Reset
        </button>
      </div>
      {error && <Message kind="error">{error}</Message>}
      {result && (
        <div className="result-card">
          <Message kind="success">JWT decoded. The signature was NOT verified.</Message>
          <dl className="kv">
            <JwtRow label="Header" value={JSON.stringify(result.header, null, 2)} block />
            <JwtRow label="Payload" value={JSON.stringify(result.payload, null, 2)} block />
            <JwtRow label="Signature (not verified)" value={result.signature || '(empty)'} />
            <JwtRow label="Expires" value={expiry} />
            <JwtRow label="Issued at" value={result.issuedAt ?? 'No iat claim'} />
          </dl>
        </div>
      )}
    </section>
  );
}

function JwtRow({ label, value, block = false }: { label: string; value: string; block?: boolean }) {
  return (
    <div className="kv-row">
      <dt>{label}</dt>
      <dd>
        <code className={`kv-value${block ? ' kv-value-block' : ''}`}>{value}</code>
        <CopyButton text={value} label="Copy" />
      </dd>
    </div>
  );
}
