import { useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { Message } from '../components/Message';
import { TextArea } from '../components/TextArea';
import { ToolHeader } from '../components/ToolHeader';
import { decodeUrlComponent, encodeUrlComponent } from './url';
import { errorMessage } from '../lib/errors';
import type { ToolProps } from './types';

const EXAMPLE = 'https://example.com/search?q=hello world&lang=日本語';

export function UrlTool({ isFavorite, onToggleFavorite }: ToolProps) {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const run = (mode: 'encode' | 'decode') => {
    try {
      const value = mode === 'encode' ? encodeUrlComponent(input) : decodeUrlComponent(input);
      setOutput(value);
      setError('');
      setSuccess(mode === 'encode' ? 'Input encoded as a URL component.' : 'URL component decoded.');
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
        title="URL Encoder / Decoder"
        description="Encode text for use in a URL, or decode percent-encoded text."
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
      <TextArea
        id="url-input"
        label="Input"
        value={input}
        onChange={setInput}
        placeholder={`Text or URL component, for example: ${EXAMPLE}`}
        rows={6}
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
      {output !== '' && <TextArea id="url-output" label="Output" value={output} readOnly rows={6} />}
    </section>
  );
}
