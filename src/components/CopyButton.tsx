import { useEffect, useRef, useState } from 'react';
import { copyToClipboard } from '../lib/clipboard';

interface CopyButtonProps {
  text: string;
  label?: string;
  disabled?: boolean;
  className?: string;
  title?: string;
}

type CopyState = 'idle' | 'copied' | 'error';

export function CopyButton({ text, label = 'Copy', disabled = false, className = '', title }: CopyButtonProps) {
  const [state, setState] = useState<CopyState>('idle');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleClick = async () => {
    try {
      await copyToClipboard(text);
      setState('copied');
    } catch {
      setState('error');
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 1800);
  };

  return (
    <button
      type="button"
      className={`btn ${className}`.trim()}
      onClick={handleClick}
      disabled={disabled}
      title={title ?? (state === 'error' ? 'Copy failed. Select the text and copy it manually.' : label)}
    >
      <span aria-live="polite">{state === 'copied' ? 'Copied!' : state === 'error' ? 'Copy failed' : label}</span>
    </button>
  );
}
