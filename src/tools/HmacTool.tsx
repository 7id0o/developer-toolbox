import { useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { Message } from '../components/Message';
import { TextArea } from '../components/TextArea';
import { ToolHeader } from '../components/ToolHeader';
import { errorMessage } from '../lib/errors';
import { createHmac, type HmacAlgorithm } from './hmac';
import type { ToolProps } from './types';

const EXAMPLE_MESSAGE = 'The quick brown fox jumps over the lazy dog';
const EXAMPLE_SECRET = 'key';

export function HmacTool({ isFavorite, onToggleFavorite }: ToolProps) {
  const [message, setMessage] = useState('');
  const [secret, setSecret] = useState('');
  const [algorithm, setAlgorithm] = useState<HmacAlgorithm>('SHA-256');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (nextMessage: string, nextSecret: string, nextAlgorithm: HmacAlgorithm) => {
    setBusy(true);
    try {
      const digest = await createHmac(nextMessage, nextSecret, nextAlgorithm);
      setOutput(digest);
      setError('');
      setSuccess(`HMAC generated with ${nextAlgorithm} (hex).`);
    } catch (err) {
      setOutput('');
      setError(errorMessage(err));
      setSuccess('');
    } finally {
      setBusy(false);
    }
  };

  const loadExample = () => {
    setMessage(EXAMPLE_MESSAGE);
    setSecret(EXAMPLE_SECRET);
    setAlgorithm('SHA-256');
    void run(EXAMPLE_MESSAGE, EXAMPLE_SECRET, 'SHA-256');
  };

  const reset = () => {
    setMessage('');
    setSecret('');
    setAlgorithm('SHA-256');
    setOutput('');
    setError('');
    setSuccess('');
  };

  return (
    <section className="tool-page">
      <ToolHeader
        title="HMAC Generator"
        description="Create an HMAC signature with SHA-256 or SHA-512. The secret key never leaves this page."
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
      <Message kind="info">HMACs are created locally with the Web Crypto API. The secret key is never stored or sent.</Message>
      <TextArea
        id="hmac-message"
        label="Message"
        value={message}
        onChange={setMessage}
        placeholder="Message to sign"
        rows={5}
      />
      <div className="controls">
        <div className="field field-inline">
          <label className="field-label" htmlFor="hmac-secret">
            Secret key
          </label>
          <input
            id="hmac-secret"
            className="input mono"
            type="password"
            value={secret}
            onChange={(event) => setSecret(event.target.value)}
            placeholder="Secret key"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <div className="field field-inline">
          <label className="field-label" htmlFor="hmac-algorithm">
            Algorithm
          </label>
          <select
            id="hmac-algorithm"
            className="input"
            value={algorithm}
            onChange={(event) => setAlgorithm(event.target.value as HmacAlgorithm)}
          >
            <option value="SHA-256">SHA-256</option>
            <option value="SHA-512">SHA-512</option>
          </select>
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void run(message, secret, algorithm)}>
          Generate HMAC
        </button>
        <CopyButton text={output} label="Copy output" disabled={!output} />
        <button type="button" className="btn" onClick={loadExample}>
          Example
        </button>
        <button type="button" className="btn btn-ghost" onClick={reset}>
          Reset
        </button>
      </div>
      {error && <Message kind="error">{error}</Message>}
      {success && <Message kind="success">{success}</Message>}
      {output !== '' && <TextArea id="hmac-output" label="Output" value={output} readOnly rows={3} />}
    </section>
  );
}
