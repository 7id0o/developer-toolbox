import type { ReactNode } from 'react';

interface MessageProps {
  kind: 'error' | 'success' | 'info';
  children: ReactNode;
}

export function Message({ kind, children }: MessageProps) {
  return (
    <p className={`message message-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}
