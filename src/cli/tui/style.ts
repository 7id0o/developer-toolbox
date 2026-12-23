/** Small ANSI style helper. Pass SGR codes such as "1;36" or "7". */
export function style(text: string, codes: string): string {
  if (codes === '') return text;
  return `\x1b[${codes}m${text}\x1b[0m`;
}
