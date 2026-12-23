import { useState, type ComponentType } from 'react';
import { CopyButton } from '../components/CopyButton';
import { Message } from '../components/Message';
import { TextArea } from '../components/TextArea';
import { ToolHeader } from '../components/ToolHeader';
import { errorMessage } from '../lib/errors';
import type { ToolProps } from './types';

export interface TransformMode {
  id: string;
  label: string;
  /** Text loaded by the Example button. */
  example: string;
  /** Message shown after a successful run. */
  success: string;
  /** Transform the current input. Throw an Error to show an error message. */
  action: (input: string) => string;
  inputLabel?: string;
  placeholder?: string;
}

export interface TransformToolConfig {
  title: string;
  description: string;
  inputId: string;
  inputLabel: string;
  placeholder?: string;
  defaultInput?: string;
  singleLine?: boolean;
  inputRows?: number;
  runLabel?: string;
  outputLabel?: string;
  outputRows?: number;
  modes: TransformMode[];
}

interface TransformToolProps extends ToolProps {
  config: TransformToolConfig;
}

export function TransformTool({ config, isFavorite, onToggleFavorite }: TransformToolProps) {
  const firstMode = config.modes[0] as TransformMode;
  const [activeId, setActiveId] = useState(firstMode.id);
  const [input, setInput] = useState(config.defaultInput ?? '');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const mode = config.modes.find((item) => item.id === activeId) ?? firstMode;
  const inputLabel = mode.inputLabel ?? config.inputLabel;
  const placeholder = mode.placeholder ?? config.placeholder;
  const runLabel = config.runLabel ?? 'Run';

  const clearStatus = () => {
    setOutput('');
    setError('');
    setSuccess('');
  };

  const selectMode = (id: string) => {
    setActiveId(id);
    clearStatus();
  };

  const run = () => {
    try {
      const value = mode.action(input);
      setOutput(value);
      setError('');
      setSuccess(mode.success);
    } catch (err) {
      setOutput('');
      setError(errorMessage(err));
      setSuccess('');
    }
  };

  const loadExample = () => {
    setInput(mode.example);
    setOutput('');
    setError('');
    setSuccess('');
  };

  const reset = () => {
    setActiveId(firstMode.id);
    setInput(config.defaultInput ?? '');
    setOutput('');
    setError('');
    setSuccess('');
  };

  return (
    <section className="tool-page">
      <ToolHeader
        title={config.title}
        description={config.description}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
      {config.modes.length > 1 && (
        <div className="btn-row" role="group" aria-label="Mode">
          {config.modes.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`btn${item.id === activeId ? ' btn-primary' : ''}`}
              aria-pressed={item.id === activeId}
              onClick={() => selectMode(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
      {config.singleLine ? (
        <div className="field">
          <label className="field-label" htmlFor={config.inputId}>
            {inputLabel}
          </label>
          <input
            id={config.inputId}
            className="input mono"
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={placeholder}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
          />
        </div>
      ) : (
        <TextArea
          id={config.inputId}
          label={inputLabel}
          value={input}
          onChange={setInput}
          placeholder={placeholder}
          rows={config.inputRows ?? 8}
        />
      )}
      <div className="btn-row">
        <button type="button" className="btn btn-primary" onClick={run}>
          {runLabel}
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
      {output !== '' && (
        <TextArea
          id={`${config.inputId}-output`}
          label={config.outputLabel ?? 'Output'}
          value={output}
          readOnly
          rows={config.outputRows ?? 8}
        />
      )}
    </section>
  );
}

/** Build a tool component from a declarative transform configuration. */
export function createTransformTool(config: TransformToolConfig): ComponentType<ToolProps> {
  function GeneratedTransformTool(props: ToolProps) {
    return <TransformTool {...props} config={config} />;
  }
  return GeneratedTransformTool;
}
