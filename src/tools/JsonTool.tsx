import { useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { Message } from '../components/Message';
import { TextArea } from '../components/TextArea';
import { ToolHeader } from '../components/ToolHeader';
import { formatJson, minifyJson } from './json';
import type { ToolProps } from './types';

const EXAMPLE = '{"name":"developer-toolbox","version":1,"private":true,"tools":["json","base64","url"]}';

export function JsonTool({ isFavorite, onToggleFavorite }: ToolProps) {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const run = (mode: 'format' | 'minify') => {
    const result = mode === 'format' ? formatJson(input) : minifyJson(input);
    if (result.ok) {
      setOutput(result.value);
      setError('');
      setSuccess(mode === 'format' ? 'JSON is valid and formatted.' : 'JSON is valid and minified.');
    } else {
      setOutput('');
      setError(result.error);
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
        title="JSON Formatter"
        description="Format, minify and validate JSON. Syntax errors show the line and column."
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
      <TextArea id="json-input" label="Input JSON" value={input} onChange={setInput} placeholder={EXAMPLE} rows={10} />
      <div className="btn-row">
        <button type="button" className="btn btn-primary" onClick={() => run('format')}>
          Format
        </button>
        <button type="button" className="btn" onClick={() => run('minify')}>
          Minify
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
      {output !== '' && <TextArea id="json-output" label="Output" value={output} readOnly rows={12} />}
    </section>
  );
}
