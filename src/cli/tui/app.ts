import { errorMessage } from '../../lib/errors';
import { CLI_CATEGORIES, CLI_TOOLS, findCliTool, searchCliTools, type CliToolInfo } from '../catalog';
import { CLI_VERSION, runCli, type CliIO } from '../run';
import { copyToClipboard } from './clipboard';
import {
  charWidth,
  clipDisplay,
  displayWidth,
  padEndDisplay,
  sanitizeLine,
  stripAnsi,
  style,
  truncateDisplay,
  wrapDisplay,
} from './display';
import type { MouseEvent, TuiEvent } from './events';
import {
  defaultValues,
  exampleValues,
  getToolSpec,
  visibleChoices,
  visibleFields,
  visibleFlags,
  type ChoiceSpec,
  type FlagSpec,
  type ToolSpec,
  type ToolValues,
} from './forms';

const ST_BOLD = '1';
const ST_DIM = '2';
const ST_CYAN = '36';
const ST_BOLD_CYAN = '1;36';
const ST_RED = '31';
const ST_BOLD_RED = '1;31';
const ST_REVERSE = '7';
const ST_BOLD_REVERSE = '1;7';
const ST_GREEN = '32';

const ALL_CATEGORY = 'All';

export interface HitRegion {
  id: string;
  col: number;
  row: number;
  width: number;
  height: number;
}

export interface Frame {
  output: string;
  plain: string;
  hits: HitRegion[];
  width: number;
  height: number;
}

interface Span {
  text: string;
  style?: string;
  hit?: string;
}

interface FocusItem {
  kind: 'choice' | 'flag' | 'field' | 'button';
  id: string;
  key: string;
}

interface HomeState {
  query: string;
  category: string;
  selectedIndex: number;
  scroll: number;
  listViewport: number;
}

interface ToolUiState {
  specId: string;
  values: ToolValues;
  cursors: Record<string, number>;
  output: string;
  error: string;
  outputScroll: number;
  outputViewport: number;
  outputTotal: number;
  focusKey: string | null;
}

type HomeRow = { type: 'header'; label: string } | { type: 'tool'; tool: CliToolInfo; index: number };

export interface TuiAppOptions {
  cwd?: string;
  env?: NodeJS.ProcessEnv;
  copy?: (text: string) => boolean;
  version?: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function spanWidth(span: Span): number {
  return displayWidth(sanitizeLine(span.text));
}

function spansWidth(spans: Span[]): number {
  return spans.reduce((sum, span) => sum + spanWidth(span), 0);
}

function span(text: string, styleCode = '', hit?: string): Span {
  return hit === undefined ? { text, style: styleCode } : { text, style: styleCode, hit };
}

function justify(left: Span[], right: Span[], width: number): Span[] {
  const gap = Math.max(1, width - spansWidth(left) - spansWidth(right));
  return [...left, span(' '.repeat(gap)), ...right];
}

function wrapChips(label: string, chips: Span[], width: number): Span[][] {
  const rows: Span[][] = [];
  const labelText = label === '' ? '' : label.endsWith(' ') ? label : `${label} `;
  const labelWidth = displayWidth(labelText);
  let current: Span[] = [];
  let col = 0;
  const startRow = (): void => {
    current = [];
    if (labelText !== '') {
      current.push(span(labelText, ST_BOLD));
    }
    col = labelWidth;
  };
  startRow();
  for (const chip of chips) {
    const widthOfChip = spanWidth(chip);
    const afterLabel = labelWidth > 0 && current.length === 1 && col === labelWidth;
    const gap = current.length > 0 && !afterLabel ? 1 : 0;
    if (col + gap + widthOfChip > width && col > labelWidth) {
      rows.push(current);
      current = [];
      if (labelWidth > 0) {
        current.push(span(' '.repeat(labelWidth)));
      }
      col = labelWidth;
    } else if (gap > 0) {
      current.push(span(' '));
      col += 1;
    }
    if (widthOfChip > width - col) {
      const trimmed = clipDisplay(chip.text, Math.max(1, width - col));
      current.push({ ...chip, text: trimmed });
      col += displayWidth(trimmed);
    } else {
      current.push(chip);
      col += widthOfChip;
    }
  }
  rows.push(current);
  return rows;
}

function normalizeSingleLine(text: string): string {
  let out = '';
  for (const char of text.replace(/\r\n/g, '\n').replace(/\r/g, '\n')) {
    const codePoint = char.codePointAt(0) as number;
    if (char === '\n' || char === '\t') out += ' ';
    else if (codePoint >= 0x20 && (codePoint < 0x7f || codePoint >= 0xa0)) out += char;
  }
  return out;
}

function normalizeInsertedText(raw: string, multiline: boolean): string {
  let out = '';
  for (const char of raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n')) {
    const codePoint = char.codePointAt(0) as number;
    if (char === '\n') out += multiline ? '\n' : ' ';
    else if (char === '\t') out += '  ';
    else if (codePoint >= 0x20 && (codePoint < 0x7f || codePoint >= 0xa0)) out += char;
  }
  return out;
}

function splitCharLines(value: string): string[][] {
  const lines: string[][] = [[]];
  for (const char of value) {
    if (char === '\n') lines.push([]);
    else (lines[lines.length - 1] as string[]).push(char);
  }
  return lines;
}

function lineStartIndex(lines: string[][], lineIndex: number): number {
  let index = 0;
  for (let i = 0; i < lineIndex; i += 1) {
    index += (lines[i]?.length ?? 0) + 1;
  }
  return index;
}

function cursorLineCol(lines: string[][], cursor: number): { line: number; col: number } {
  let start = 0;
  for (let i = 0; i < lines.length; i += 1) {
    const length = lines[i]?.length ?? 0;
    if (cursor <= start + length) return { line: i, col: cursor - start };
    start += length + 1;
  }
  const last = lines.length - 1;
  return { line: last, col: lines[last]?.length ?? 0 };
}

function moveCursorVertical(lines: string[][], cursor: number, delta: number): number {
  const { line, col } = cursorLineCol(lines, cursor);
  const nextLine = clamp(line + delta, 0, lines.length - 1);
  const nextCol = Math.min(col, lines[nextLine]?.length ?? 0);
  return lineStartIndex(lines, nextLine) + nextCol;
}

function lineBounds(lines: string[][], cursor: number): { start: number; end: number } {
  const { line } = cursorLineCol(lines, cursor);
  const start = lineStartIndex(lines, line);
  return { start, end: start + (lines[line]?.length ?? 0) };
}

/** Build spans for one editable line. Cursor is a code point index, or null when unfocused. */
function lineContentSpans(chars: string[], cursorCol: number | null, width: number, placeholder = ''): Span[] {
  if (width <= 0) return [];
  if (chars.length === 0) {
    if (cursorCol !== null) {
      const spans: Span[] = [span(' ', ST_REVERSE)];
      if (placeholder !== '' && width > 1) spans.push(span(truncateDisplay(placeholder, width - 1), ST_DIM));
      return spans;
    }
    if (placeholder !== '') return [span(truncateDisplay(placeholder, width), ST_DIM)];
    return [];
  }
  if (cursorCol === null) {
    const plain = truncateDisplay(chars.join(''), width);
    return plain === '' ? [] : [span(plain)];
  }
  const cursorPos = clamp(cursorCol, 0, chars.length);
  const cursorChar = cursorPos < chars.length ? chars[cursorPos] : undefined;
  const cursorWidth = cursorChar === undefined ? 1 : Math.max(1, charWidth(cursorChar.codePointAt(0) as number));
  const maxBefore = cursorPos === chars.length ? width - cursorWidth : Math.max(0, Math.min(cursorPos, Math.floor(width / 2)));
  let start = cursorPos;
  let beforeUsed = 0;
  while (start > 0) {
    const previous = chars[start - 1] as string;
    const charColumns = Math.max(1, charWidth(previous.codePointAt(0) as number));
    if (beforeUsed + charColumns > maxBefore || beforeUsed + charColumns + cursorWidth > width) break;
    beforeUsed += charColumns;
    start -= 1;
  }
  let end = cursorPos + (cursorChar === undefined ? 0 : 1);
  let afterUsed = 0;
  while (end < chars.length) {
    const next = chars[end] as string;
    const charColumns = Math.max(1, charWidth(next.codePointAt(0) as number));
    if (beforeUsed + cursorWidth + afterUsed + charColumns > width) break;
    afterUsed += charColumns;
    end += 1;
  }
  while (start > 0) {
    const previous = chars[start - 1] as string;
    const charColumns = Math.max(1, charWidth(previous.codePointAt(0) as number));
    if (beforeUsed + cursorWidth + afterUsed + charColumns > width) break;
    beforeUsed += charColumns;
    start -= 1;
  }
  const spans: Span[] = [];
  if (start < cursorPos) spans.push(span(chars.slice(start, cursorPos).join('')));
  spans.push(span(cursorChar ?? ' ', ST_REVERSE));
  if (end > cursorPos + 1) spans.push(span(chars.slice(cursorPos + 1, end).join('')));
  return spans;
}

function padSpans(spans: Span[], width: number): Span[] {
  const missing = width - spansWidth(spans);
  if (missing <= 0) return spans;
  return [...spans, span(' '.repeat(missing))];
}

class FrameBuilder {
  readonly lines: Array<string | undefined>;
  hits: HitRegion[] = [];
  row = 0;

  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    this.lines = new Array<string | undefined>(height).fill(undefined);
  }

  addHit(hit: HitRegion): void {
    if (hit.row < 0 || hit.row >= this.height || hit.width <= 0 || hit.height <= 0) return;
    const maxHeight = this.height - hit.row;
    this.hits.push({ ...hit, width: Math.min(hit.width, this.width), height: Math.min(hit.height, maxHeight) });
  }

  private renderSpans(spans: Span[]): string {
    let line = '';
    let col = 0;
    for (const item of spans) {
      const text = sanitizeLine(item.text);
      let fitted = text;
      let itemWidth = displayWidth(fitted);
      if (col + itemWidth > this.width) {
        fitted = clipDisplay(fitted, Math.max(0, this.width - col));
        itemWidth = displayWidth(fitted);
      }
      if (fitted === '') continue;
      line += style(fitted, item.style ?? '');
      if (item.hit !== undefined) {
        this.addHit({ id: item.hit, col, row: this.row, width: itemWidth, height: 1 });
      }
      col += itemWidth;
    }
    return line;
  }

  addSpans(spans: Span[]): void {
    if (this.row >= this.height) {
      this.row += 1;
      return;
    }
    this.lines[this.row] = this.renderSpans(spans);
    this.row += 1;
  }

  setRow(index: number, spans: Span[]): void {
    if (index < 0 || index >= this.height) return;
    this.hits = this.hits.filter((hit) => hit.row !== index);
    const savedRow = this.row;
    this.row = index;
    this.lines[index] = this.renderSpans(spans);
    this.row = savedRow;
  }

  clear(): void {
    this.lines.fill(undefined);
    this.hits = [];
    this.row = 0;
  }

  toFrame(): Frame {
    const plainLines: string[] = [];
    const outputLines: string[] = [];
    for (let i = 0; i < this.height; i += 1) {
      const line = this.lines[i] ?? '';
      outputLines.push(`${line}\x1b[K`);
      plainLines.push(stripAnsi(line));
    }
    const output = `\x1b[H${outputLines.join('\r\n')}\x1b[J`;
    return { output, plain: plainLines.join('\n'), hits: [...this.hits], width: this.width, height: this.height };
  }
}

/** Interactive terminal app: home list + tool forms. Pure state machine; rendering is separate. */
export class TuiApp {
  private screen: 'home' | 'tool' = 'home';
  private activeToolId: string | null = null;
  private readonly home: HomeState = {
    query: '',
    category: ALL_CATEGORY,
    selectedIndex: 0,
    scroll: 0,
    listViewport: 10,
  };
  private readonly toolStates = new Map<string, ToolUiState>();
  private searchFocused = false;
  private helpOpen = false;
  private status = '';
  private exitRequested = false;
  private lastFrame: Frame | null = null;
  private readonly cwd: string;
  private readonly env: NodeJS.ProcessEnv;
  private readonly copy: (text: string) => boolean;
  private readonly version: string;

  constructor(options: TuiAppOptions = {}) {
    this.cwd = options.cwd ?? process.cwd();
    this.env = options.env ?? process.env;
    this.copy = options.copy ?? copyToClipboard;
    this.version = options.version ?? CLI_VERSION;
  }

  render(width: number, height: number): Frame {
    const safeWidth = Math.max(20, Math.floor(width));
    const safeHeight = Math.max(8, Math.floor(height));
    const fb = new FrameBuilder(safeWidth, safeHeight);
    if (this.helpOpen) {
      this.renderHelp(fb);
    } else if (this.screen === 'home') {
      this.renderHome(fb);
    } else {
      this.renderTool(fb);
    }
    const frame = fb.toFrame();
    this.lastFrame = frame;
    return frame;
  }

  async handleEvent(event: TuiEvent): Promise<'continue' | 'exit'> {
    this.status = '';
    this.exitRequested = false;
    if (this.helpOpen) {
      this.handleHelpEvent(event);
      return this.exitRequested ? 'exit' : 'continue';
    }
    if (event.type === 'mouse') {
      await this.handleMouse(event);
    } else if (event.type === 'paste') {
      this.handlePaste(event.text);
    } else {
      await this.handleKey(event);
    }
    return this.exitRequested ? 'exit' : 'continue';
  }

  private handleHelpEvent(event: TuiEvent): void {
    if (event.type === 'mouse') {
      if (event.kind === 'press' && event.button === 0) this.helpOpen = false;
      return;
    }
    if (event.type === 'key') {
      if (event.key === 'char' && event.ctrl) {
        if (event.text === 'c') this.exitRequested = true;
        return;
      }
      if (event.key === 'escape' || event.key === 'enter' || event.key === 'char') {
        const text = event.text ?? '';
        if (event.key !== 'char' || text === '?' || text === 'q' || text === ' ') this.helpOpen = false;
      }
    }
  }

  private async handleMouse(event: MouseEvent): Promise<void> {
    if (event.kind === 'wheel') {
      this.handleWheel(event.wheel ?? 1);
      return;
    }
    if (event.kind !== 'press' || event.button !== 0) return;
    const hit = this.findHit(event.col, event.row);
    if (!hit) return;
    await this.handleHit(hit);
  }

  private findHit(col: number, row: number): HitRegion | undefined {
    const hits = this.lastFrame?.hits ?? [];
    for (let i = hits.length - 1; i >= 0; i -= 1) {
      const hit = hits[i] as HitRegion;
      if (row >= hit.row && row < hit.row + hit.height && col >= hit.col && col < hit.col + hit.width) return hit;
    }
    return undefined;
  }

  private handleWheel(direction: number): void {
    if (this.screen === 'home') {
      this.scrollList(direction * 3);
    } else {
      this.scrollOutput(direction * 3);
    }
  }

  private scrollList(delta: number): void {
    const tools = this.filteredTools();
    const rows = this.buildHomeRows(tools);
    const viewport = Math.max(1, this.home.listViewport);
    const maxScroll = Math.max(0, rows.length - viewport);
    this.home.scroll = clamp(this.home.scroll + delta, 0, maxScroll);
    const selectedRow = rows.findIndex((row) => row.type === 'tool' && row.index === this.home.selectedIndex);
    if (selectedRow === -1) return;
    if (selectedRow < this.home.scroll) {
      const next = rows.findIndex((row, index) => index >= this.home.scroll && row.type === 'tool');
      const row = next === -1 ? undefined : rows[next];
      if (row?.type === 'tool') this.home.selectedIndex = row.index;
    } else if (selectedRow >= this.home.scroll + viewport) {
      for (let index = Math.min(rows.length - 1, this.home.scroll + viewport - 1); index >= this.home.scroll; index -= 1) {
        const row = rows[index];
        if (row?.type === 'tool') {
          this.home.selectedIndex = row.index;
          break;
        }
      }
    }
  }

  private scrollOutput(delta: number): void {
    const state = this.activeToolState();
    if (!state) return;
    const maxScroll = Math.max(0, state.outputTotal - Math.max(1, state.outputViewport));
    state.outputScroll = clamp(state.outputScroll + delta, 0, maxScroll);
  }

  private findTool(id: string): CliToolInfo {
    const tool = findCliTool(id);
    if (!tool) throw new Error(`Unknown tool "${id}".`);
    return tool;
  }

  private activeToolState(): ToolUiState | null {
    if (this.activeToolId === null) return null;
    return this.toolStates.get(this.activeToolId) ?? null;
  }

  private ensureToolState(id: string): ToolUiState {
    const spec = getToolSpec(id);
    let state = this.toolStates.get(id);
    if (!state) {
      state = {
        specId: id,
        values: defaultValues(spec),
        cursors: {},
        output: '',
        error: '',
        outputScroll: 0,
        outputViewport: 0,
        outputTotal: 0,
        focusKey: null,
      };
      this.toolStates.set(id, state);
    }
    return state;
  }

  private openTool(id: string): void {
    this.findTool(id);
    this.screen = 'tool';
    this.activeToolId = id;
    this.searchFocused = false;
    this.helpOpen = false;
    this.status = '';
    const spec = getToolSpec(id);
    const state = this.ensureToolState(id);
    this.normalizeFocus(spec, state);
  }

  private goHome(): void {
    this.screen = 'home';
    this.activeToolId = null;
    this.helpOpen = false;
    this.searchFocused = false;
    this.status = '';
  }

  private focusableItems(spec: ToolSpec, state: ToolUiState): FocusItem[] {
    const items: FocusItem[] = [];
    for (const choice of visibleChoices(spec, state.values)) {
      items.push({ kind: 'choice', id: choice.id, key: `choice:${choice.id}` });
    }
    for (const flag of visibleFlags(spec, state.values)) {
      items.push({ kind: 'flag', id: flag.id, key: `flag:${flag.id}` });
    }
    for (const field of visibleFields(spec, state.values)) {
      items.push({ kind: 'field', id: field.id, key: `field:${field.id}` });
    }
    for (const extra of spec.extras ?? []) {
      items.push({ kind: 'button', id: `extra:${extra.id}`, key: `button:extra:${extra.id}` });
    }
    items.push({ kind: 'button', id: 'run', key: 'button:run' });
    items.push({ kind: 'button', id: 'example', key: 'button:example' });
    items.push({ kind: 'button', id: 'reset', key: 'button:reset' });
    if (state.output !== '') items.push({ kind: 'button', id: 'copy', key: 'button:copy' });
    items.push({ kind: 'button', id: 'back', key: 'button:back' });
    return items;
  }

  private normalizeFocus(spec: ToolSpec, state: ToolUiState): void {
    const items = this.focusableItems(spec, state);
    if (state.focusKey !== null && items.some((item) => item.key === state.focusKey)) return;
    const firstField = items.find((item) => item.kind === 'field');
    state.focusKey = firstField?.key ?? items[0]?.key ?? null;
  }

  private moveFocus(spec: ToolSpec, state: ToolUiState, delta: number): void {
    const items = this.focusableItems(spec, state);
    if (items.length === 0) return;
    const index = items.findIndex((item) => item.key === state.focusKey);
    const nextIndex = index === -1 ? (delta > 0 ? 0 : items.length - 1) : (index + delta + items.length) % items.length;
    state.focusKey = items[nextIndex]?.key ?? null;
  }

  private resetHomeSelection(): void {
    this.home.selectedIndex = 0;
    this.home.scroll = 0;
  }

  private filteredTools(): CliToolInfo[] {
    const query = this.home.query.trim();
    const matched = query === '' ? CLI_TOOLS : searchCliTools(query);
    if (this.home.category === ALL_CATEGORY) return matched;
    return matched.filter((tool) => tool.category === this.home.category);
  }

  private buildHomeRows(tools: CliToolInfo[]): HomeRow[] {
    const rows: HomeRow[] = [];
    const showHeaders = this.home.category === ALL_CATEGORY && this.home.query.trim() === '';
    let toolIndex = 0;
    if (showHeaders) {
      for (const category of CLI_CATEGORIES) {
        const inCategory = tools.filter((tool) => tool.category === category);
        if (inCategory.length === 0) continue;
        rows.push({ type: 'header', label: category });
        for (const tool of inCategory) {
          rows.push({ type: 'tool', tool, index: toolIndex });
          toolIndex += 1;
        }
      }
    } else {
      for (const tool of tools) {
        rows.push({ type: 'tool', tool, index: toolIndex });
        toolIndex += 1;
      }
    }
    return rows;
  }

  private ensureSelectedVisible(tools: CliToolInfo[]): void {
    const rows = this.buildHomeRows(tools);
    const selectedRow = rows.findIndex((row) => row.type === 'tool' && row.index === this.home.selectedIndex);
    if (selectedRow === -1) return;
    const viewport = Math.max(1, this.home.listViewport);
    if (selectedRow < this.home.scroll) this.home.scroll = selectedRow;
    else if (selectedRow >= this.home.scroll + viewport) this.home.scroll = selectedRow - viewport + 1;
    this.home.scroll = clamp(this.home.scroll, 0, Math.max(0, rows.length - viewport));
  }

  private moveSelection(delta: number): void {
    const tools = this.filteredTools();
    if (tools.length === 0) return;
    this.home.selectedIndex = clamp(this.home.selectedIndex + delta, 0, tools.length - 1);
    this.ensureSelectedVisible(tools);
  }

  private cycleCategory(delta: number): void {
    const categories = [ALL_CATEGORY, ...CLI_CATEGORIES];
    const index = categories.indexOf(this.home.category);
    const next = categories[(index + delta + categories.length) % categories.length] ?? ALL_CATEGORY;
    this.home.category = next;
    this.resetHomeSelection();
  }

  private openSelectedTool(): void {
    const tools = this.filteredTools();
    const tool = tools[this.home.selectedIndex];
    if (tool) this.openTool(tool.id);
  }

  private async handleHit(hit: HitRegion): Promise<void> {
    const { id } = hit;
    if (id === 'help') {
      this.helpOpen = true;
      return;
    }
    if (id === 'help-close') {
      this.helpOpen = false;
      return;
    }
    if (id === 'quit') {
      this.exitRequested = true;
      return;
    }
    if (id === 'search') {
      this.searchFocused = true;
      return;
    }
    if (id === 'search-clear') {
      this.home.query = '';
      this.resetHomeSelection();
      this.searchFocused = true;
      return;
    }
    if (id.startsWith('category:')) {
      this.home.category = id.slice('category:'.length);
      this.searchFocused = false;
      this.resetHomeSelection();
      return;
    }
    if (id.startsWith('tool:')) {
      this.openTool(id.slice('tool:'.length));
      return;
    }
    if (id === 'list-up' || id === 'list-down') {
      this.scrollList(id === 'list-up' ? -3 : 3);
      return;
    }
    if (id === 'output-up' || id === 'output-down') {
      this.scrollOutput(id === 'output-up' ? -3 : 3);
      return;
    }
    if (this.screen !== 'tool' || this.activeToolId === null) return;
    const spec = getToolSpec(this.activeToolId);
    const state = this.ensureToolState(this.activeToolId);
    this.normalizeFocus(spec, state);

    if (id.startsWith('field:')) {
      const fieldId = id.slice('field:'.length);
      state.focusKey = `field:${fieldId}`;
      const value = state.values.fields[fieldId] ?? '';
      state.cursors[fieldId] = Array.from(value).length;
      return;
    }
    if (id.startsWith('choice:')) {
      const rest = id.slice('choice:'.length);
      const separator = rest.indexOf(':');
      if (separator === -1) return;
      const choiceId = rest.slice(0, separator);
      const value = rest.slice(separator + 1);
      state.focusKey = `choice:${choiceId}`;
      state.values.choices[choiceId] = value;
      this.normalizeFocus(spec, state);
      return;
    }
    if (id.startsWith('flag:')) {
      const flagId = id.slice('flag:'.length);
      state.focusKey = `flag:${flagId}`;
      this.toggleFlag(spec, state, flagId);
      return;
    }
    if (id === 'button:run') {
      state.focusKey = 'button:run';
      await this.runActive();
      return;
    }
    if (id === 'button:example') {
      state.focusKey = 'button:example';
      await this.applyExample();
      return;
    }
    if (id === 'button:reset') {
      state.focusKey = 'button:reset';
      this.resetActiveTool();
      return;
    }
    if (id === 'button:copy') {
      state.focusKey = 'button:copy';
      this.copyOutput();
      return;
    }
    if (id === 'button:back') {
      this.goHome();
      return;
    }
    if (id.startsWith('button:extra:')) {
      const extraId = id.slice('button:extra:'.length);
      const extra = (spec.extras ?? []).find((item) => item.id === extraId);
      if (!extra) return;
      state.focusKey = `button:extra:${extraId}`;
      await this.runRequest(extra.argv, undefined);
    }
  }

  private handlePaste(text: string): void {
    if (this.screen === 'home') {
      this.searchFocused = true;
      this.home.query = normalizeSingleLine(`${this.home.query}${text}`);
      this.resetHomeSelection();
      return;
    }
    const state = this.activeToolState();
    if (!state) return;
    const focus = state.focusKey;
    if (focus === null || !focus.startsWith('field:')) return;
    const fieldId = focus.slice('field:'.length);
    const spec = getToolSpec(state.specId);
    const field = visibleFields(spec, state.values).find((item) => item.id === fieldId);
    if (!field) return;
    const chars = Array.from(state.values.fields[fieldId] ?? '');
    const cursor = clamp(state.cursors[fieldId] ?? chars.length, 0, chars.length);
    const inserted = normalizeInsertedText(text, field.multiline === true);
    if (inserted === '') return;
    const insertChars = Array.from(inserted);
    chars.splice(cursor, 0, ...insertChars);
    state.values.fields[fieldId] = chars.join('');
    state.cursors[fieldId] = cursor + insertChars.length;
  }

  private async handleKey(event: Extract<TuiEvent, { type: 'key' }>): Promise<void> {
    if (event.key === 'char' && event.ctrl && event.text === 'c') {
      this.exitRequested = true;
      return;
    }
    if (this.screen === 'home') {
      this.handleHomeKey(event);
    } else {
      await this.handleToolKey(event);
    }
  }

  private handleHomeKey(event: Extract<TuiEvent, { type: 'key' }>): void {
    const ctrl = event.ctrl === true;
    const text = event.text ?? '';
    if (this.searchFocused) {
      if (event.key === 'escape') {
        this.home.query = '';
        this.searchFocused = false;
        this.resetHomeSelection();
        return;
      }
      if (event.key === 'enter') {
        this.openSelectedTool();
        return;
      }
      if (event.key === 'down' || event.key === 'up') {
        this.searchFocused = false;
        this.moveSelection(event.key === 'down' ? 1 : -1);
        return;
      }
      if (event.key === 'tab' || event.key === 'backtab') {
        this.searchFocused = false;
        this.cycleCategory(event.key === 'tab' ? 1 : -1);
        return;
      }
      if (event.key === 'backspace') {
        const chars = Array.from(this.home.query);
        if (chars.length > 0) {
          chars.pop();
          this.home.query = chars.join('');
          this.resetHomeSelection();
        }
        return;
      }
      if (event.key === 'char' && ctrl) {
        if (text === 'u') {
          this.home.query = '';
          this.resetHomeSelection();
        } else if (text === 'w') {
          const next = this.home.query.replace(/\s*\S+$/, '');
          if (next !== this.home.query) {
            this.home.query = next;
            this.resetHomeSelection();
          }
        }
        return;
      }
      if (event.key === 'char') {
        const inserted = normalizeSingleLine(text);
        if (inserted !== '') {
          this.home.query += inserted;
          this.resetHomeSelection();
        }
      }
      return;
    }

    if (event.key === 'char' && ctrl) return;
    if (event.key === 'char') {
      if (text === 'q') {
        this.exitRequested = true;
        return;
      }
      if (text === '?') {
        this.helpOpen = true;
        return;
      }
      if (text === '/') {
        this.searchFocused = true;
        return;
      }
      const inserted = normalizeSingleLine(text);
      if (inserted !== '') {
        this.searchFocused = true;
        this.home.query = normalizeSingleLine(`${this.home.query}${inserted}`);
        this.resetHomeSelection();
      }
      return;
    }
    const tools = this.filteredTools();
    switch (event.key) {
      case 'up':
        this.moveSelection(-1);
        break;
      case 'down':
        this.moveSelection(1);
        break;
      case 'pageup':
        this.moveSelection(-Math.max(1, this.home.listViewport));
        break;
      case 'pagedown':
        this.moveSelection(Math.max(1, this.home.listViewport));
        break;
      case 'home':
        if (tools.length > 0) {
          this.home.selectedIndex = 0;
          this.ensureSelectedVisible(tools);
        }
        break;
      case 'end':
        if (tools.length > 0) {
          this.home.selectedIndex = tools.length - 1;
          this.ensureSelectedVisible(tools);
        }
        break;
      case 'enter':
        this.openSelectedTool();
        break;
      case 'tab':
        this.cycleCategory(1);
        break;
      case 'backtab':
        this.cycleCategory(-1);
        break;
      case 'escape':
        if (this.home.query !== '' || this.home.category !== ALL_CATEGORY) {
          this.home.query = '';
          this.home.category = ALL_CATEGORY;
          this.resetHomeSelection();
        }
        break;
      default:
        break;
    }
  }

  private async handleToolKey(event: Extract<TuiEvent, { type: 'key' }>): Promise<void> {
    if (this.activeToolId === null) return;
    const spec = getToolSpec(this.activeToolId);
    const state = this.ensureToolState(this.activeToolId);
    this.normalizeFocus(spec, state);
    const ctrl = event.ctrl === true;
    const text = event.text ?? '';

    if (event.key === 'f5' || (event.key === 'char' && ctrl && text === 'r')) {
      await this.runActive();
      return;
    }
    if (event.key === 'escape') {
      this.goHome();
      return;
    }
    if (event.key === 'tab') {
      this.moveFocus(spec, state, 1);
      return;
    }
    if (event.key === 'backtab') {
      this.moveFocus(spec, state, -1);
      return;
    }
    if (event.key === 'pageup') {
      this.scrollOutput(-Math.max(1, state.outputViewport));
      return;
    }
    if (event.key === 'pagedown') {
      this.scrollOutput(Math.max(1, state.outputViewport));
      return;
    }

    const focus = state.focusKey;
    if (focus !== null && focus.startsWith('field:')) {
      await this.handleFieldKey(spec, state, focus.slice('field:'.length), event);
      return;
    }

    if (event.key === 'char' && ctrl) return;
    if (event.key === 'char') {
      if (text === 'q') {
        this.exitRequested = true;
        return;
      }
      if (text === '?') {
        this.helpOpen = true;
        return;
      }
      if (text === ' ') {
        await this.activateFocus(spec, state);
        return;
      }
      const shortcut = text.toLowerCase();
      if (shortcut === 'r') {
        await this.runActive();
        return;
      }
      if (shortcut === 'e') {
        await this.applyExample();
        return;
      }
      if (shortcut === 's') {
        this.resetActiveTool();
        return;
      }
      if (shortcut === 'c') {
        this.copyOutput();
        return;
      }
      if (shortcut === 'b') {
        this.goHome();
      }
      return;
    }
    if (event.key === 'up') {
      this.moveFocus(spec, state, -1);
      return;
    }
    if (event.key === 'down') {
      this.moveFocus(spec, state, 1);
      return;
    }
    if (event.key === 'left' || event.key === 'right') {
      if (focus !== null && focus.startsWith('choice:')) {
        this.cycleChoice(spec, state, focus.slice('choice:'.length), event.key === 'right' ? 1 : -1);
      } else {
        this.moveFocus(spec, state, event.key === 'right' ? 1 : -1);
      }
      return;
    }
    if (event.key === 'enter') {
      await this.activateFocus(spec, state);
    }
  }

  private async handleFieldKey(
    spec: ToolSpec,
    state: ToolUiState,
    fieldId: string,
    event: Extract<TuiEvent, { type: 'key' }>,
  ): Promise<void> {
    const field = visibleFields(spec, state.values).find((item) => item.id === fieldId);
    if (!field) return;
    const multiline = field.multiline === true;
    const value = state.values.fields[fieldId] ?? '';
    const chars = Array.from(value);
    const cursor = clamp(state.cursors[fieldId] ?? chars.length, 0, chars.length);
    const lines = splitCharLines(value);
    const apply = (nextChars: string[], nextCursor: number): void => {
      state.values.fields[fieldId] = nextChars.join('');
      state.cursors[fieldId] = clamp(nextCursor, 0, nextChars.length);
    };

    if (event.key === 'char' && event.ctrl) {
      const text = event.text ?? '';
      const bounds = lineBounds(lines, cursor);
      if (text === 'a') {
        state.cursors[fieldId] = bounds.start;
      } else if (text === 'e') {
        state.cursors[fieldId] = bounds.end;
      } else if (text === 'u') {
        chars.splice(bounds.start, cursor - bounds.start);
        apply(chars, bounds.start);
      } else if (text === 'w') {
        let index = cursor;
        while (index > bounds.start && /\s/.test(chars[index - 1] as string)) index -= 1;
        while (index > bounds.start && !/\s/.test(chars[index - 1] as string)) index -= 1;
        chars.splice(index, cursor - index);
        apply(chars, index);
      }
      return;
    }

    switch (event.key) {
      case 'char': {
        const inserted = normalizeInsertedText(event.text ?? '', multiline);
        if (inserted === '') return;
        const insertChars = Array.from(inserted);
        chars.splice(cursor, 0, ...insertChars);
        apply(chars, cursor + insertChars.length);
        return;
      }
      case 'backspace':
        if (cursor > 0) {
          chars.splice(cursor - 1, 1);
          apply(chars, cursor - 1);
        }
        return;
      case 'delete':
        if (cursor < chars.length) {
          chars.splice(cursor, 1);
          apply(chars, cursor);
        }
        return;
      case 'left':
        apply(chars, Math.max(0, cursor - 1));
        return;
      case 'right':
        apply(chars, Math.min(chars.length, cursor + 1));
        return;
      case 'home': {
        const bounds = lineBounds(lines, cursor);
        apply(chars, bounds.start);
        return;
      }
      case 'end': {
        const bounds = lineBounds(lines, cursor);
        apply(chars, bounds.end);
        return;
      }
      case 'up':
        if (multiline) apply(chars, moveCursorVertical(lines, cursor, -1));
        else this.moveFocus(spec, state, -1);
        return;
      case 'down':
        if (multiline) apply(chars, moveCursorVertical(lines, cursor, 1));
        else this.moveFocus(spec, state, 1);
        return;
      case 'enter':
        if (multiline) {
          chars.splice(cursor, 0, '\n');
          apply(chars, cursor + 1);
        } else {
          await this.runActive();
        }
        return;
      default:
        return;
    }
  }

  private cycleChoice(spec: ToolSpec, state: ToolUiState, choiceId: string, delta: number): void {
    const choice = visibleChoices(spec, state.values).find((item) => item.id === choiceId);
    if (!choice) return;
    const current = state.values.choices[choiceId] ?? choice.defaultValue;
    const index = choice.options.findIndex((option) => option.value === current);
    const nextIndex = (index + delta + choice.options.length) % choice.options.length;
    const next = choice.options[nextIndex];
    if (!next && choice.options.length === 0) return;
    state.values.choices[choiceId] = next ? next.value : choice.defaultValue;
    this.normalizeFocus(spec, state);
  }

  private toggleFlag(spec: ToolSpec, state: ToolUiState, flagId: string): void {
    const flag = visibleFlags(spec, state.values).find((item) => item.id === flagId);
    if (!flag) return;
    const current = state.values.flags[flagId] ?? flag.defaultValue;
    state.values.flags[flagId] = !current;
  }

  private async activateFocus(spec: ToolSpec, state: ToolUiState): Promise<void> {
    const key = state.focusKey;
    if (key === null) {
      await this.runActive();
      return;
    }
    if (key.startsWith('choice:')) {
      this.cycleChoice(spec, state, key.slice('choice:'.length), 1);
      return;
    }
    if (key.startsWith('flag:')) {
      this.toggleFlag(spec, state, key.slice('flag:'.length));
      return;
    }
    if (key === 'button:run') {
      await this.runActive();
      return;
    }
    if (key === 'button:example') {
      await this.applyExample();
      return;
    }
    if (key === 'button:reset') {
      this.resetActiveTool();
      return;
    }
    if (key === 'button:copy') {
      this.copyOutput();
      return;
    }
    if (key === 'button:back') {
      this.goHome();
      return;
    }
    if (key.startsWith('button:extra:')) {
      const extraId = key.slice('button:extra:'.length);
      const extra = (spec.extras ?? []).find((item) => item.id === extraId);
      if (extra) await this.runRequest(extra.argv, undefined);
    }
  }

  private async runActive(): Promise<void> {
    if (this.activeToolId === null) return;
    const spec = getToolSpec(this.activeToolId);
    const state = this.ensureToolState(this.activeToolId);
    const request = spec.run(state.values);
    await this.runRequest(request.argv, request.stdin);
  }

  private async applyExample(): Promise<void> {
    if (this.activeToolId === null) return;
    const spec = getToolSpec(this.activeToolId);
    const state = this.ensureToolState(this.activeToolId);
    state.values = exampleValues(spec, state.values);
    state.cursors = {};
    for (const field of spec.fields) {
      state.cursors[field.id] = Array.from(state.values.fields[field.id] ?? '').length;
    }
    state.output = '';
    state.error = '';
    state.outputScroll = 0;
    this.normalizeFocus(spec, state);
    await this.runActive();
  }

  private resetActiveTool(): void {
    if (this.activeToolId === null) return;
    const spec = getToolSpec(this.activeToolId);
    const state = this.ensureToolState(this.activeToolId);
    state.values = defaultValues(spec);
    state.cursors = {};
    state.output = '';
    state.error = '';
    state.outputScroll = 0;
    state.focusKey = null;
    this.normalizeFocus(spec, state);
    this.status = '';
  }

  private copyOutput(): void {
    const state = this.activeToolState();
    if (!state || state.output === '') return;
    const copied = this.copy(state.output);
    this.status = copied ? 'Copied output to clipboard.' : 'Clipboard is not available here. Select the text manually.';
  }

  private async runRequest(argv: string[], stdin: string | undefined): Promise<void> {
    const state = this.activeToolState();
    if (!state) return;
    let stdout = '';
    let stderr = '';
    const io: CliIO = {
      stdout: (text) => {
        stdout += text;
      },
      stderr: (text) => {
        stderr += text;
      },
      ...(stdin !== undefined ? { readStdin: async () => stdin } : {}),
    };
    let code: number;
    try {
      code = await runCli(argv, io, this.cwd, this.env);
    } catch (error) {
      stderr = `error: ${errorMessage(error)}\n`;
      code = 1;
    }
    if (code === 0) {
      state.output = stdout.replace(/\r?\n$/, '');
      state.error = '';
      if (state.output === '') this.status = 'The tool returned no output.';
    } else {
      state.output = '';
      state.error = stderr.replace(/^error:\s*/, '').trim() || 'The tool failed.';
    }
    state.outputScroll = 0;
  }

  private renderHome(fb: FrameBuilder): void {
    const width = fb.width;
    const height = fb.height;
    const topLeft: Span[] = [
      span(' dtb ', ST_BOLD_CYAN),
      span(`${this.version}`, ST_DIM),
      span('  Developer Toolbox', ST_BOLD),
    ];
    const topRight: Span[] = [span('[ ? Help ]', '', 'help'), span(' '), span('[ Quit ]', '', 'quit')];
    fb.addSpans(justify(topLeft, topRight, width));

    // Search row.
    const searchPrefix = `${this.searchFocused ? '▸' : ' '} Search: `;
    const prefixWidth = displayWidth(searchPrefix);
    const clearWidth = this.home.query !== '' ? 4 : 0;
    const boxWidth = Math.max(10, width - prefixWidth - clearWidth);
    const boxInner = Math.max(1, boxWidth - 2);
    const queryChars = Array.from(this.home.query);
    const searchContent = lineContentSpans(
      queryChars,
      this.searchFocused ? queryChars.length : null,
      boxInner,
      'Type to search tools...',
    );
    const paddedSearch = padSpans(searchContent, boxInner);
    fb.addSpans([
      span(searchPrefix, this.searchFocused ? ST_BOLD_CYAN : '', 'search'),
      span('[', ST_DIM, 'search'),
      ...paddedSearch.map((item) => ({ ...item, hit: 'search' })),
      span(']', ST_DIM, 'search'),
      ...(this.home.query !== '' ? [span(' '), span('[x]', '', 'search-clear')] : []),
    ]);

    // Category chips.
    const categoryChips: Span[] = [ALL_CATEGORY, ...CLI_CATEGORIES].map((category) => {
      const active = this.home.category === category;
      return span(active ? `● ${category}` : `○ ${category}`, active ? ST_BOLD_REVERSE : '', `category:${category}`);
    });
    const categoryRows = wrapChips('Category:', categoryChips, width);
    for (const row of categoryRows) fb.addSpans(row);

    const tools = this.filteredTools();
    if (this.home.selectedIndex >= tools.length) this.home.selectedIndex = Math.max(0, tools.length - 1);
    const rows = this.buildHomeRows(tools);
    const viewport = Math.max(0, height - 1 - fb.row - 1);
    this.home.listViewport = viewport;
    const maxScroll = Math.max(0, rows.length - Math.max(1, viewport));
    this.home.scroll = clamp(this.home.scroll, 0, maxScroll);

    const startShown = rows.length === 0 || viewport === 0 ? 0 : this.home.scroll + 1;
    const endShown = Math.min(rows.length, this.home.scroll + viewport);
    const infoLeftText = this.home.query.trim() !== '' ? `  ${tools.length} of ${CLI_TOOLS.length} tools` : `  ${tools.length} tools`;
    const infoLeft = [span(infoLeftText, ST_DIM)];
    const infoRight: Span[] = [
      span('[ ▲ ]', '', 'list-up'),
      span(` ${startShown}-${endShown} of ${rows.length} `, ST_DIM),
      span('[ ▼ ]', '', 'list-down'),
    ];
    fb.addSpans(justify(infoLeft, infoRight, width));

    const contentBottom = height - 1;
    const listViewportNow = Math.max(0, contentBottom - fb.row);
    this.home.listViewport = listViewportNow;
    this.home.scroll = clamp(this.home.scroll, 0, Math.max(0, rows.length - Math.max(1, listViewportNow)));
    if (tools.length === 0) {
      if (fb.row < contentBottom) {
        fb.addSpans([span(`  No tools match "${truncateDisplay(this.home.query, Math.max(8, width - 24))}".`, ST_BOLD)]);
      }
      if (fb.row < contentBottom) fb.addSpans([span('  Try another search, or press Esc to clear the filter.', ST_DIM)]);
    } else {
      const nameWidth = Math.min(28, Math.max(16, Math.floor(width * 0.3)));
      const idWidth = 10;
      const descWidth = Math.max(8, width - 2 - nameWidth - 2 - idWidth - 3);
      const visibleRows = rows.slice(this.home.scroll, this.home.scroll + listViewportNow);
      for (const row of visibleRows) {
        if (fb.row >= contentBottom) break;
        if (row.type === 'header') {
          const label = ` ${row.label} `;
          const line = `─${label}${'─'.repeat(Math.max(0, width - displayWidth(label) - 1))}`;
          fb.addSpans([span(line, ST_BOLD_CYAN)]);
        } else {
          const selected = row.index === this.home.selectedIndex;
          const name = padEndDisplay(truncateDisplay(row.tool.name, nameWidth), nameWidth);
          const id = padEndDisplay(row.tool.id, idWidth);
          const desc = truncateDisplay(row.tool.description, descWidth);
          const text = padEndDisplay(`${selected ? '▸' : ' '} ${name}  ${id} — ${desc}`, width);
          const rowSpan: Span = span(text, selected ? ST_BOLD_REVERSE : '');
          rowSpan.hit = `tool:${row.tool.id}`;
          fb.addSpans([rowSpan]);
        }
      }
    }

    while (fb.row < height - 1) fb.addSpans([]);
    const footerText = this.searchFocused
      ? 'Type to search · ↑↓ choose · Enter open · Esc clear · ? help · q quit'
      : 'Click/↑↓ choose · Enter open · / search · Tab category · wheel scroll · ? help · q quit';
    fb.setRow(height - 1, [span(` ${truncateDisplay(footerText, width - 2)}`, ST_DIM)]);
  }

  private renderTool(fb: FrameBuilder): void {
    if (this.activeToolId === null) {
      this.goHome();
      this.renderHome(fb);
      return;
    }
    const width = fb.width;
    const height = fb.height;
    const tool = this.findTool(this.activeToolId);
    const spec = getToolSpec(this.activeToolId);
    const state = this.ensureToolState(this.activeToolId);
    this.normalizeFocus(spec, state);

    const backFocused = state.focusKey === 'button:back';
    const left: Span[] = [span('[ ← All tools ]', backFocused ? ST_BOLD_REVERSE : ST_CYAN, 'button:back')];
    const rightMax = Math.max(8, width - spanWidth(left[0] as Span) - 2);
    const rightText = truncateDisplay(`${tool.name}  ·  ${tool.id}`, rightMax);
    fb.addSpans(justify(left, [span(rightText, ST_BOLD)], width));

    const descWidth = Math.max(10, width - 2);
    for (const line of wrapDisplay(tool.description, descWidth).slice(0, 2)) {
      fb.addSpans([span(`  ${line}`)]);
    }
    fb.addSpans([span('─'.repeat(width), ST_DIM)]);

    const fields = visibleFields(spec, state.values);
    const choices = visibleChoices(spec, state.values);
    const flags = visibleFlags(spec, state.values);
    const multilineFields = fields.filter((field) => field.multiline === true);
    const singleFields = fields.filter((field) => field.multiline !== true);

    // Count fixed form rows to decide the textarea height and leave room for output.
    const allButtons = this.toolButtonSpans(spec, state);
    const buttonRows = wrapChips('', allButtons, width).length;
    let fixedRows = buttonRows + singleFields.length;
    for (const choice of choices) {
      fixedRows += wrapChips(this.choiceLabel(choice, state.focusKey === `choice:${choice.id}`), this.choiceSpans(choice, state), width).length;
    }
    if (flags.length > 0) {
      const anyFlagFocused = state.focusKey !== null && state.focusKey.startsWith('flag:');
      fixedRows += wrapChips(this.flagsLabel(anyFlagFocused), this.flagSpans(flags, state), width).length;
    }
    const hasOutput = state.output !== '' || state.error !== '';
    const contentBottom = height - 1;
    const available = contentBottom - fb.row;
    const outputMin = hasOutput ? 4 : 0;
    const fixedWithoutAreas = fixedRows + multilineFields.length;
    const textareaRows = multilineFields.length > 0
      ? clamp(Math.floor((available - fixedWithoutAreas - outputMin) / multilineFields.length), 1, 4)
      : 1;

    for (const choice of choices) {
      const focused = state.focusKey === `choice:${choice.id}`;
      const label = this.choiceLabel(choice, focused);
      const rows = wrapChips(label, this.choiceSpans(choice, state), width);
      for (const row of rows) fb.addSpans(row);
    }
    if (flags.length > 0) {
      const anyFlagFocused = state.focusKey !== null && state.focusKey.startsWith('flag:');
      const rows = wrapChips(this.flagsLabel(anyFlagFocused), this.flagSpans(flags, state), width);
      for (const row of rows) fb.addSpans(row);
    }

    for (const field of fields) {
      if (fb.row >= contentBottom) break;
      const focused = state.focusKey === `field:${field.id}`;
      const value = state.values.fields[field.id] ?? '';
      const chars = Array.from(value);
      const cursor = clamp(state.cursors[field.id] ?? chars.length, 0, chars.length);
      if (field.multiline === true) {
        const startRow = fb.row;
        const labelText = `${focused ? '▸' : ' '} ${field.label}`;
        fb.addSpans([span(labelText, focused ? ST_BOLD_CYAN : '')]);
        const lines = splitCharLines(value);
        const { line: cursorLine, col: cursorColumn } = cursorLineCol(lines, cursor);
        const startLine = clamp(cursorLine - Math.floor(textareaRows / 2), 0, Math.max(0, lines.length - textareaRows));
        const innerWidth = Math.max(4, width - 6);
        for (let rowIndex = 0; rowIndex < textareaRows; rowIndex += 1) {
          const lineIndex = startLine + rowIndex;
          const lineChars = lines[lineIndex];
          let contentSpans: Span[];
          if (value === '' && lineIndex === 0) {
            contentSpans = lineContentSpans([], focused ? 0 : null, innerWidth, field.placeholder ?? '');
          } else if (lineChars === undefined) {
            contentSpans = [];
          } else if (field.secret === true) {
            const masked = lineChars.map(() => '•');
            contentSpans = lineContentSpans(masked, focused && lineIndex === cursorLine ? cursorColumn : null, innerWidth);
          } else {
            contentSpans = lineContentSpans(
              lineChars,
              focused && lineIndex === cursorLine ? cursorColumn : null,
              innerWidth,
            );
          }
          const padded = padSpans(contentSpans, innerWidth);
          fb.addSpans([
            span('  │ ', ST_DIM),
            ...padded,
            ...(width >= 12 ? [span(' │', ST_DIM)] : []),
          ]);
        }
        const fieldHeight = fb.row - startRow;
        fb.addHit({ id: `field:${field.id}`, col: 0, row: startRow, width, height: fieldHeight });
      } else {
        const startRow = fb.row;
        const labelWidth = Math.min(18, Math.max(10, Math.floor(width * 0.24)));
        const label = padEndDisplay(truncateDisplay(`${focused ? '▸' : ' '} ${field.label}`, labelWidth), labelWidth);
        const boxWidth = Math.max(4, width - labelWidth);
        const innerWidth = Math.max(1, boxWidth - 2);
        let contentSpans: Span[];
        if (field.secret === true) {
          const masked = chars.map(() => '•');
          contentSpans = lineContentSpans(masked, focused ? cursor : null, innerWidth, field.placeholder ?? '');
        } else {
          contentSpans = lineContentSpans(chars, focused ? cursor : null, innerWidth, field.placeholder ?? '');
        }
        const padded = padSpans(contentSpans, innerWidth);
        fb.addSpans([
          span(label, focused ? ST_BOLD_CYAN : ''),
          span('[', ST_DIM),
          ...padded,
          span(']', ST_DIM),
        ]);
        fb.addHit({ id: `field:${field.id}`, col: 0, row: startRow, width, height: 1 });
      }
    }

    for (const row of wrapChips('', allButtons, width)) {
      if (fb.row >= contentBottom) break;
      fb.addSpans(row);
    }

    if (hasOutput) {
      const remaining = contentBottom - fb.row;
      if (remaining >= 2) {
        const isError = state.error !== '';
        const content = isError ? state.error : state.output;
        const innerWidth = Math.max(4, width - 6);
        const wrapped = wrapDisplay(content, innerWidth);
        const contentRows = Math.max(0, remaining - 1);
        const maxScroll = Math.max(0, wrapped.length - contentRows);
        state.outputViewport = contentRows;
        state.outputTotal = wrapped.length;
        state.outputScroll = clamp(state.outputScroll, 0, maxScroll);
        const first = contentRows > 0 && wrapped.length > 0 ? state.outputScroll + 1 : 0;
        const last = Math.min(wrapped.length, state.outputScroll + contentRows);
        const copyFocused = state.focusKey === 'button:copy';
        const rightSpans: Span[] = [];
        if (!isError) rightSpans.push(span('[ Copy ]', copyFocused ? ST_BOLD_REVERSE : ST_CYAN, 'button:copy'));
        if (wrapped.length > contentRows) {
          if (rightSpans.length > 0) rightSpans.push(span(' '));
          rightSpans.push(
            span('[ ▲ ]', '', 'output-up'),
            span(` ${first}-${last} of ${wrapped.length} `, ST_DIM),
            span('[ ▼ ]', '', 'output-down'),
          );
        }
        fb.addSpans(
          justify([span(isError ? '  Error' : '  Output', isError ? ST_BOLD_RED : ST_BOLD_CYAN)], rightSpans, width),
        );
        for (let rowIndex = 0; rowIndex < contentRows; rowIndex += 1) {
          const line = wrapped[state.outputScroll + rowIndex] ?? '';
          fb.addSpans([
            span('  │ ', ST_DIM),
            span(padEndDisplay(line, innerWidth), isError ? ST_RED : ''),
            ...(width >= 12 ? [span(' │', ST_DIM)] : []),
          ]);
        }
      }
    }

    while (fb.row < height - 1) fb.addSpans([]);
    if (this.status !== '') {
      fb.setRow(height - 1, [span(` ${truncateDisplay(this.status, width - 2)}`, ST_GREEN)]);
      return;
    }
    const focusField = state.focusKey !== null && state.focusKey.startsWith('field:')
      ? fields.find((field) => `field:${field.id}` === state.focusKey)
      : undefined;
    const hint = focusField?.multiline === true
      ? 'Tab move · Enter newline · Ctrl+R/F5 run · Esc back · ? help · q quit'
      : focusField !== undefined
        ? 'Type text · Tab move · Ctrl+R/F5 run · Esc back · ? help · q quit'
        : 'Tab/Click move · Enter press · R run · E example · S reset · C copy · B back · ? help · q quit';
    const footerLeft = ` ${truncateDisplay(hint, Math.max(4, width - 12))}`;
    fb.setRow(height - 1, [span(footerLeft, ST_DIM), span(' [ ? Help ]', '', 'help')]);
  }

  private choiceLabel(choice: ChoiceSpec, focused: boolean): string {
    return `${focused ? '▸' : ' '} ${choice.label}:`;
  }

  private choiceSpans(choice: ChoiceSpec, state: ToolUiState): Span[] {
    const selected = state.values.choices[choice.id] ?? choice.defaultValue;
    const focused = state.focusKey === `choice:${choice.id}`;
    return choice.options.map((option) => {
      const active = option.value === selected;
      const styleCode = active ? (focused ? ST_BOLD_REVERSE : ST_BOLD_CYAN) : focused ? ST_REVERSE : '';
      return span(`${active ? '●' : '○'} ${option.label}`, styleCode, `choice:${choice.id}:${option.value}`);
    });
  }

  private flagsLabel(anyFocused: boolean): string {
    return `${anyFocused ? '▸' : ' '} Options:`;
  }

  private flagSpans(flags: FlagSpec[], state: ToolUiState): Span[] {
    return flags.map((flag) => {
      const checked = state.values.flags[flag.id] ?? flag.defaultValue;
      const focused = state.focusKey === `flag:${flag.id}`;
      const styleCode = focused ? ST_BOLD_REVERSE : checked ? ST_CYAN : '';
      return span(`${checked ? '[✓]' : '[ ]'} ${flag.label}`, styleCode, `flag:${flag.id}`);
    });
  }

  private toolButtonSpans(spec: ToolSpec, state: ToolUiState): Span[] {
    const buttons: Array<{ label: string; id: string; primary?: boolean }> = [];
    for (const extra of spec.extras ?? []) buttons.push({ label: extra.label, id: `button:extra:${extra.id}` });
    buttons.push({ label: 'Run', id: 'button:run', primary: true });
    buttons.push({ label: 'Example', id: 'button:example' });
    buttons.push({ label: 'Reset', id: 'button:reset' });
    if (state.output !== '') buttons.push({ label: 'Copy', id: 'button:copy' });
    buttons.push({ label: 'Back', id: 'button:back' });
    return buttons.map((button) => {
      const focused = state.focusKey === button.id;
      const styleCode = focused ? ST_BOLD_REVERSE : button.primary ? ST_BOLD_CYAN : '';
      return span(`[ ${button.label} ]`, styleCode, button.id);
    });
  }

  private renderHelp(fb: FrameBuilder): void {
    fb.clear();
    const width = fb.width;
    const height = fb.height;
    const title = ' Developer Toolbox help';
    fb.addSpans([span(title, ST_BOLD_CYAN)]);
    fb.addSpans([span('─'.repeat(width), ST_DIM)]);
    const lines = [
      'Mouse',
      '  Click a tool, category chip, option, field or button.',
      '  Click a field and type. Click Example to fill and run it.',
      '  Use the mouse wheel or click ▲ / ▼ to scroll lists and output.',
      '  Click Copy to copy the output. Shift+drag selects terminal text.',
      '',
      'Keyboard',
      '  ↑ ↓ / PgUp PgDn / Home End   move or scroll',
      '  Enter                        open a tool or press the focused button',
      '  Tab / Shift+Tab              next or previous control',
      '  ← → / Space                  change an option or toggle a checkbox',
      '  R / E / S / C / B            run, example, reset, copy, back (outside text fields)',
      '  /                            jump to search on the home screen',
      '  Ctrl+R or F5                 run the current tool',
      '  Esc                          go back or close this help',
      '  q or Ctrl+C                  quit',
      '',
      'Command line',
      '  dtb <tool> --help            usage for one tool',
      '  dtb list                     list all tools',
      '  dtb shell                    old typed shell',
    ];
    const bottom = height - 1;
    for (const raw of lines) {
      if (fb.row >= bottom) break;
      for (const line of wrapDisplay(raw, Math.max(10, width - 2))) {
        if (fb.row >= bottom) break;
        const isHeading = raw === 'Mouse' || raw === 'Keyboard' || raw === 'Command line';
        fb.addSpans([span(` ${line}`, isHeading ? ST_BOLD : '')]);
      }
    }
    while (fb.row < bottom) fb.addSpans([]);
    fb.setRow(height - 1, [span(' Click anywhere or press Esc / Enter / ? to close this help.', ST_DIM)]);
    fb.addHit({ id: 'help-close', col: 0, row: 0, width, height });
  }
}
