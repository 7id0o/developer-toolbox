/**
 * Create a URL-friendly slug. Accents are removed, text is lowercased and
 * runs of non-letter characters become the separator. Letters from any
 * language (for example Chinese or Cyrillic) are kept.
 */
export function slugify(input: string, separator = '-'): string {
  const slug = input
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^\p{L}\p{N}]+/gu, separator);
  const escaped = separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return slug.replace(new RegExp(`^${escaped}+|${escaped}+$`, 'g'), '');
}
