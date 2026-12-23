/** Convert a practical subset of Markdown to safe HTML. */

import { escapeHtml } from './html';

function isSafeUrl(url: string): boolean {
  const compact = Array.from(url)
    .filter((char) => char.charCodeAt(0) > 0x20)
    .join('')
    .toLowerCase();
  return !/^(?:javascript|data|vbscript):/.test(compact);
}

function applyEmphasis(escaped: string): string {
  return escaped
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^\w])__(.+?)__(?!\w)/g, '$1<strong>$2</strong>')
    .replace(/~~(.+?)~~/g, '<del>$1</del>')
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
    .replace(/(^|[^\w])_([^_\n]+)_(?!\w)/g, '$1<em>$2</em>');
}

function renderInline(raw: string): string {
  let text = raw.replace(/[\uE000\uE001]/g, '');
  const tokens: string[] = [];
  const stash = (html: string): string => {
    const token = `\uE000${tokens.length}\uE001`;
    tokens.push(html);
    return token;
  };

  text = text.replace(/`([^`\n]+)`/g, (_match, code: string) => stash(`<code>${escapeHtml(code)}</code>`));
  text = text.replace(/\\([\\`*_{}[\]()#+\-.!>~|])/g, (_match, char: string) => stash(escapeHtml(char)));
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_match, label: string, url: string) => {
    const safe = isSafeUrl(url) ? url : '#';
    return stash(`<a href="${escapeHtml(safe)}">${applyEmphasis(escapeHtml(label))}</a>`);
  });

  const html = applyEmphasis(escapeHtml(text));
  return html.replace(/\uE000(\d+)\uE001/g, (_match, index: string) => tokens[Number(index)] ?? '');
}

function isHorizontalRule(line: string): boolean {
  return /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line);
}

function isBlockStart(line: string): boolean {
  return (
    /^\s*(```+|~~~+)/.test(line) ||
    /^#{1,6}\s+/.test(line) ||
    isHorizontalRule(line) ||
    /^\s*>\s?/.test(line) ||
    /^\s*[-*+]\s+/.test(line) ||
    /^\s*\d+[.)]\s+/.test(line)
  );
}

/** Convert Markdown headings, lists, links, code, quotes and emphasis to HTML. */
export function markdownToHtml(input: string): string {
  const lines = input.replace(/\r\n?/g, '\n').split('\n');
  const blocks: string[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index] ?? '';
    if (line.trim() === '') {
      index += 1;
      continue;
    }

    const fence = /^\s*(```+|~~~+)\s*([^`\s]*)?\s*$/.exec(line);
    if (fence) {
      const marker = fence[1] ?? '```';
      const fenceChar = marker[0] === '~' ? '~' : '`';
      const fenceLength = marker.length;
      const language = (fence[2] ?? '').replace(/[^A-Za-z0-9_+-]/g, '');
      const codeLines: string[] = [];
      index += 1;
      const closePattern = new RegExp(`^\\s*${fenceChar}{${fenceLength},}\\s*$`);
      while (index < lines.length) {
        const candidate = lines[index] ?? '';
        if (closePattern.test(candidate)) {
          index += 1;
          break;
        }
        codeLines.push(candidate);
        index += 1;
      }
      const code = escapeHtml(codeLines.join('\n'));
      const classAttribute = language === '' ? '' : ` class="language-${language}"`;
      blocks.push(`<pre><code${classAttribute}>${code}${codeLines.length > 0 ? '\n' : ''}</code></pre>`);
      continue;
    }

    const heading = /^(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/.exec(line);
    if (heading) {
      const level = (heading[1] ?? '#').length;
      blocks.push(`<h${level}>${renderInline(heading[2] ?? '')}</h${level}>`);
      index += 1;
      continue;
    }

    if (isHorizontalRule(line)) {
      blocks.push('<hr>');
      index += 1;
      continue;
    }

    if (/^\s*>\s?/.test(line)) {
      const quoted: string[] = [];
      while (index < lines.length && /^\s*>\s?/.test(lines[index] ?? '')) {
        quoted.push((lines[index] ?? '').replace(/^\s*>\s?/, ''));
        index += 1;
      }
      blocks.push(`<blockquote>\n${markdownToHtml(quoted.join('\n'))}\n</blockquote>`);
      continue;
    }

    if (/^\s*[-*+]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\s*[-*+]\s+/.test(lines[index] ?? '')) {
        items.push((lines[index] ?? '').replace(/^\s*[-*+]\s+/, ''));
        index += 1;
      }
      blocks.push(`<ul>\n${items.map((item) => `<li>${renderInline(item)}</li>`).join('\n')}\n</ul>`);
      continue;
    }

    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index] ?? '')) {
        items.push((lines[index] ?? '').replace(/^\s*\d+[.)]\s+/, ''));
        index += 1;
      }
      blocks.push(`<ol>\n${items.map((item) => `<li>${renderInline(item)}</li>`).join('\n')}\n</ol>`);
      continue;
    }

    const paragraph: string[] = [];
    while (index < lines.length) {
      const current = lines[index] ?? '';
      if (current.trim() === '' || isBlockStart(current)) break;
      paragraph.push(current);
      index += 1;
    }
    blocks.push(`<p>${renderInline(paragraph.join('\n'))}</p>`);
  }

  return blocks.join('\n');
}
