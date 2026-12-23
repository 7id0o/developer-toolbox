import { useState, type ReactNode } from 'react';
import { Message } from '../components/Message';
import { ToolHeader } from '../components/ToolHeader';
import { errorMessage } from '../lib/errors';
import { convertColor } from './color';
import { checkContrast, type ContrastCheck } from './contrast';
import type { ToolProps } from './types';

const DEFAULT_FOREGROUND = '#3b82f6';
const DEFAULT_BACKGROUND = '#ffffff';
const EXAMPLE_FOREGROUND = '#777777';
const EXAMPLE_BACKGROUND = '#ffffff';

function pickerValue(input: string, fallback: string): string {
  try {
    return convertColor(input).hex;
  } catch {
    return fallback;
  }
}

export function ContrastTool({ isFavorite, onToggleFavorite }: ToolProps) {
  const [foreground, setForeground] = useState(DEFAULT_FOREGROUND);
  const [background, setBackground] = useState(DEFAULT_BACKGROUND);
  let result: ContrastCheck | null = null;
  let error = '';
  try {
    result = checkContrast(foreground, background);
  } catch (err) {
    error = errorMessage(err);
  }

  const swap = () => {
    setForeground(background);
    setBackground(foreground);
  };

  const loadExample = () => {
    setForeground(EXAMPLE_FOREGROUND);
    setBackground(EXAMPLE_BACKGROUND);
  };

  const reset = () => {
    setForeground(DEFAULT_FOREGROUND);
    setBackground(DEFAULT_BACKGROUND);
  };

  return (
    <section className="tool-page">
      <ToolHeader
        title="Color Contrast Checker"
        description="Check the WCAG contrast ratio of text and background colors. Use HEX, RGB or HSL values."
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
      <div className="grid-2">
        <ColorField
          id="contrast-foreground"
          label="Foreground color"
          value={foreground}
          onChange={setForeground}
          picker={
            <input
              id="contrast-foreground-picker"
              className="color-picker"
              type="color"
              aria-label="Foreground color picker"
              value={pickerValue(foreground, '#000000')}
              onChange={(event) => setForeground(event.target.value)}
            />
          }
        />
        <ColorField
          id="contrast-background"
          label="Background color"
          value={background}
          onChange={setBackground}
          picker={
            <input
              id="contrast-background-picker"
              className="color-picker"
              type="color"
              aria-label="Background color picker"
              value={pickerValue(background, '#ffffff')}
              onChange={(event) => setBackground(event.target.value)}
            />
          }
        />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={swap}>
          Swap colors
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
          <div
            className="contrast-preview"
            style={{ backgroundColor: result.background.hex, color: result.foreground.hex }}
            aria-label="Contrast preview"
          >
            <strong>Large text sample</strong>
            <span>Normal text sample: the quick brown fox jumps over the lazy dog.</span>
          </div>
          <dl className="kv" aria-label="Contrast results">
            <div className="kv-row">
              <dt>Contrast ratio</dt>
              <dd>
                <code className="kv-value">{result.ratio.toFixed(2)}:1</code>
              </dd>
            </div>
            <ContrastRow label="AA normal text (4.5:1)" pass={result.normalAA} />
            <ContrastRow label="AA large text (3:1)" pass={result.largeAA} />
            <ContrastRow label="AAA normal text (7:1)" pass={result.normalAAA} />
            <ContrastRow label="AAA large text (4.5:1)" pass={result.largeAAA} />
          </dl>
        </div>
      )}
    </section>
  );
}

function ColorField({
  id,
  label,
  value,
  onChange,
  picker,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  picker: ReactNode;
}) {
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className="color-field-row">
        <input
          id={id}
          className="input mono"
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="#3b82f6, rgb(59, 130, 246) or hsl(217, 91%, 60%)"
          spellCheck={false}
          autoComplete="off"
        />
        {picker}
      </div>
    </div>
  );
}

function ContrastRow({ label, pass }: { label: string; pass: boolean }) {
  return (
    <div className="kv-row">
      <dt>{label}</dt>
      <dd>
        <span className={`badge ${pass ? 'badge-pass' : 'badge-fail'}`}>{pass ? 'Pass' : 'Fail'}</span>
      </dd>
    </div>
  );
}
