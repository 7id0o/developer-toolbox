import { useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { Message } from '../components/Message';
import { TextArea } from '../components/TextArea';
import { ToolHeader } from '../components/ToolHeader';
import { decodeBase64, encodeBase64 } from './base64';
import { errorMessage } from '../lib/errors';
import type { ToolProps } from './types';

const EXAMPLE = 'Hello, 世界 👋';

export function Base64Tool({ isFavorite, onToggleFavorite }: ToolProps) {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const run = (mode: 'encode' | 'decode') => {
    try {
      const value = mode === 'encode' ? encodeBase64(input) : decodeBase64(input);
      setOutput(value);
      setError('');
      setSuccess(mode === 'encode' ? 'Text encoded to Base64 (UTF-8).' : 'Base64 decoded to text (UTF-8).');
    } catch (err) {
      setOutput('');
      setError(errorMessage(err));
      setSuccess('');
    }
  };

  const reset = () => {
    setInput('');
    setOutput('');
    setError('');
    setSuccess('');
  };

  const loadExample = () => {
    setInput(EXAMPLE);
    setOutput('');
    setError('');
    setSuccess('');
  };

  return (
    <section className="tool-page">
      <ToolHeader
        title="Base64 Converter"
        description="Encode text to Base64, or decode Base64 back to text. Unicode is supported."
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
      <TextArea
        id="base64-input"
        label="Input"
        value={input}
        onChange={setInput}
        placeholder={`Text to encode, for example: ${EXAMPLE}`}
        rows={8}
      />
      <div className="btn-row">
        <button type="button" className="btn btn-primary" onClick={() => run('encode')}>
          Encode
        </button>
        <button type="button" className="btn" onClick={() => run('decode')}>
          Decode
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
      {output !== '' && <TextArea id="base64-output" label="Output" value={output} readOnly rows={8} />}
    </section>
  );
}
