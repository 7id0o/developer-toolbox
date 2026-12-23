import { useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { Message } from '../components/Message';
import { TextArea } from '../components/TextArea';
import { ToolHeader } from '../components/ToolHeader';
import { errorMessage } from '../lib/errors';
import { sha256, sha512 } from './hash';
import type { ToolProps } from './types';

export function HashTool({ isFavorite, onToggleFavorite }: ToolProps) {
  const [input, setInput] = useState('');
  const [hash256, setHash256] = useState('');
  const [hash512, setHash512] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const generate = async () => {
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      const text = input;
      const [a, b] = await Promise.all([sha256(text), sha512(text)]);
      setHash256(a);
      setHash512(b);
      setSuccess('SHA-256 and SHA-512 hashes generated.');
    } catch (err) {
      setHash256('');
      setHash512('');
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setInput('');
    setHash256('');
    setHash512('');
    setError('');
    setSuccess('');
  };

  const loadExample = () => {
    setInput('hello');
    setHash256('');
    setHash512('');
    setError('');
    setSuccess('');
  };

  return (
    <section className="tool-page">
      <ToolHeader
        title="Hash Generator"
        description="Generate SHA-256 and SHA-512 hashes of text with the browser's Web Crypto API."
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
      <Message kind="info">
        These are general-purpose hashes for checksums and data integrity. They are not for storing
        passwords. Use a slow password hash, such as Argon2 or bcrypt, for passwords.
      </Message>
      <TextArea id="hash-input" label="Input text" value={input} onChange={setInput} placeholder="Text to hash" rows={6} />
      <div className="btn-row">
        <button type="button" className="btn btn-primary" onClick={generate} disabled={busy}>
          {busy ? 'Generating…' : 'Generate hashes'}
        </button>
        <button type="button" className="btn" onClick={loadExample}>
          Example
        </button>
        <button type="button" className="btn btn-ghost" onClick={reset}>
          Reset
        </button>
      </div>
      {error && <Message kind="error">{error}</Message>}
      {success && <Message kind="success">{success}</Message>}
      {hash256 !== '' && (
        <div className="result-card">
          <div className="field">
            <label className="field-label" htmlFor="hash-256">
              SHA-256 (hex)
            </label>
            <textarea id="hash-256" className="textarea mono" value={hash256} readOnly rows={2} />
          </div>
          <div className="btn-row">
            <CopyButton text={hash256} label="Copy SHA-256" />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="hash-512">
              SHA-512 (hex)
            </label>
            <textarea id="hash-512" className="textarea mono" value={hash512} readOnly rows={3} />
          </div>
          <div className="btn-row">
            <CopyButton text={hash512} label="Copy SHA-512" />
          </div>
        </div>
      )}
    </section>
  );
}
