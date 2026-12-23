/** Parse terminal keyboard, mouse and paste sequences for the interactive UI. */

export type KeyName =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'home'
  | 'end'
  | 'pageup'
  | 'pagedown'
  | 'enter'
  | 'escape'
  | 'tab'
  | 'backtab'
  | 'backspace'
  | 'delete'
  | 'f5';

export interface KeyEvent {
  type: 'key';
  key: KeyName | 'char';
  text?: string;
  ctrl?: boolean;
}

export interface MouseEvent {
  type: 'mouse';
  kind: 'press' | 'release' | 'wheel';
  button: number;
  /** Zero-based column. */
  col: number;
  /** Zero-based row. */
  row: number;
  /** -1 for wheel up, 1 for wheel down. */
  wheel?: -1 | 1;
}

export interface PasteEvent {
  type: 'paste';
  text: string;
}

export type TuiEvent = KeyEvent | MouseEvent | PasteEvent;

const PASTE_START = '\x1b[200~';
const PASTE_END = '\x1b[201~';

function key(key: KeyName, extra: Partial<KeyEvent> = {}): KeyEvent {
  return { type: 'key', key, ...extra };
}

function ctrlKey(letter: string): KeyEvent {
  return { type: 'key', key: 'char', text: letter, ctrl: true };
}

function mouseFromButton(buttonRaw: number, col: number, row: number, kind: 'press' | 'release'): MouseEvent {
  if (kind === 'press' && (buttonRaw & 64) !== 0) {
    return { type: 'mouse', kind: 'wheel', button: buttonRaw, col, row, wheel: (buttonRaw & 3) === 0 ? -1 : 1 };
  }
  const base = buttonRaw & 3;
  return { type: 'mouse', kind, button: kind === 'release' && base === 3 ? 0 : base, col, row };
}

/** Stateful parser. Feed raw text chunks; call flush() after a short pause to emit a lone Escape. */
export class InputParser {
  private buffer = '';

  feed(chunk: string): TuiEvent[] {
    this.buffer += chunk;
    return this.drain(false);
  }

  flush(): TuiEvent[] {
    return this.drain(true);
  }

  hasPendingEscape(): boolean {
    return this.buffer === '\x1b';
  }

  private drain(flush: boolean): TuiEvent[] {
    const events: TuiEvent[] = [];
    while (this.buffer.length > 0) {
      const char = this.buffer[0] as string;
      if (char === '\x1b') {
        if (this.buffer.length === 1) {
          if (flush) {
            events.push(key('escape'));
            this.buffer = '';
          }
          break;
        }
        const next = this.buffer[1] as string;
        if (next === '[') {
          if (this.buffer.startsWith('\x1b[M')) {
            if (this.buffer.length < 6) {
              if (!flush) break;
              events.push(key('escape'));
              this.buffer = this.buffer.slice(1);
              continue;
            }
            const rawButton = this.buffer.charCodeAt(3) - 32;
            const x = this.buffer.charCodeAt(4) - 33;
            const y = this.buffer.charCodeAt(5) - 33;
            this.buffer = this.buffer.slice(6);
            const isRelease = (rawButton & 3) === 3;
            events.push(mouseFromButton(rawButton, Math.max(0, x), Math.max(0, y), isRelease ? 'release' : 'press'));
            continue;
          }
          if (this.buffer.startsWith(PASTE_START)) {
            const end = this.buffer.indexOf(PASTE_END, PASTE_START.length);
            if (end === -1) {
              if (!flush) break;
              this.buffer = '';
              break;
            }
            const text = this.buffer.slice(PASTE_START.length, end).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
            events.push({ type: 'paste', text });
            this.buffer = this.buffer.slice(end + PASTE_END.length);
            continue;
          }
          let finalIndex = -1;
          for (let i = 2; i < this.buffer.length; i += 1) {
            const code = this.buffer.charCodeAt(i);
            if (code >= 0x40 && code <= 0x7e) {
              finalIndex = i;
              break;
            }
          }
          if (finalIndex === -1) {
            if (!flush) break;
            events.push(key('escape'));
            this.buffer = this.buffer.slice(1);
            continue;
          }
          const body = this.buffer.slice(2, finalIndex);
          const final = this.buffer[finalIndex] as string;
          this.buffer = this.buffer.slice(finalIndex + 1);
          const csiEvent = this.parseCsi(body, final);
          if (csiEvent !== undefined) events.push(csiEvent);
          continue;
        }
        if (next === 'O') {
          if (this.buffer.length < 3) {
            if (!flush) break;
            events.push(key('escape'));
            this.buffer = this.buffer.slice(1);
            continue;
          }
          const final = this.buffer[2] as string;
          this.buffer = this.buffer.slice(3);
          const ss3 = this.parseFinal(final);
          if (ss3 !== undefined) events.push(ss3);
          continue;
        }
        if (next === 'M') {
          if (this.buffer.length < 6) {
            if (!flush) break;
            events.push(key('escape'));
            this.buffer = this.buffer.slice(1);
            continue;
          }
          const button = (this.buffer.charCodeAt(3) - 32) & 0x7f;
          const col = this.buffer.charCodeAt(4) - 33;
          const row = this.buffer.charCodeAt(5) - 33;
          this.buffer = this.buffer.slice(6);
          events.push(mouseFromButton(button, Math.max(0, col), Math.max(0, row), 'press'));
          continue;
        }
        events.push(key('escape'));
        this.buffer = this.buffer.slice(1);
        continue;
      }

      if (char === '\r') {
        if (this.buffer[1] === '\n') this.buffer = this.buffer.slice(2);
        else this.buffer = this.buffer.slice(1);
        events.push(key('enter'));
        continue;
      }
      if (char === '\n') {
        this.buffer = this.buffer.slice(1);
        events.push(key('enter'));
        continue;
      }
      if (char === '\t') {
        this.buffer = this.buffer.slice(1);
        events.push(key('tab'));
        continue;
      }
      if (char === '\x7f' || char === '\b') {
        this.buffer = this.buffer.slice(1);
        events.push(key('backspace'));
        continue;
      }
      const code = char.charCodeAt(0);
      if (code < 32) {
        this.buffer = this.buffer.slice(1);
        if (code === 3) events.push(ctrlKey('c'));
        else if (code === 18) events.push(ctrlKey('r'));
        else if (code >= 1 && code <= 26) events.push(ctrlKey(String.fromCharCode(96 + code)));
        continue;
      }
      const codePoint = this.buffer.codePointAt(0) as number;
      const text = String.fromCodePoint(codePoint);
      this.buffer = this.buffer.slice(text.length);
      events.push({ type: 'key', key: 'char', text });
    }
    return events;
  }

  private parseFinal(final: string): KeyEvent | undefined {
    switch (final) {
      case 'A':
        return key('up');
      case 'B':
        return key('down');
      case 'C':
        return key('right');
      case 'D':
        return key('left');
      case 'H':
        return key('home');
      case 'F':
        return key('end');
      default:
        return undefined;
    }
  }

  private parseCsi(body: string, final: string): TuiEvent | undefined {
    if (final === 'M' || final === 'm') {
      if (!body.startsWith('<')) return undefined;
      const parts = body.slice(1).split(';').map((part) => Number(part));
      const button = parts[0];
      const x = parts[1];
      const y = parts[2];
      if (button === undefined || x === undefined || y === undefined) return undefined;
      if (![button, x, y].every(Number.isFinite)) return undefined;
      return mouseFromButton(button, Math.max(0, x - 1), Math.max(0, y - 1), final === 'm' ? 'release' : 'press');
    }
    if (final === '~') {
      const code = Number(body.split(';')[0]);
      if (code === 1 || code === 7) return key('home');
      if (code === 4 || code === 8) return key('end');
      if (code === 3) return key('delete');
      if (code === 5) return key('pageup');
      if (code === 6) return key('pagedown');
      if (code === 15) return key('f5');
      return undefined;
    }
    if (final === 'Z') return key('backtab');
    if (body === '') return this.parseFinal(final);
    return undefined;
  }
}
