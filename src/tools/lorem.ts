const WORDS =
  'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(
    ' ',
  );

const SENTENCE_LENGTHS = [9, 7, 11, 8, 10, 6];
export const LOREM_WORDS = WORDS.length;

export type LoremUnit = 'paragraphs' | 'sentences' | 'words';

export const LOREM_LIMITS: Record<LoremUnit, number> = {
  paragraphs: 20,
  sentences: 50,
  words: 200,
};

function pickWord(index: number): string {
  return WORDS[index % WORDS.length] ?? 'lorem';
}

function makeSentence(index: number): string {
  if (index === 0) return 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';
  const length = SENTENCE_LENGTHS[index % SENTENCE_LENGTHS.length] ?? 8;
  const start = (index * 7 + 3) % WORDS.length;
  const words = Array.from({ length }, (_, offset) => pickWord(start + offset));
  const commaAt = Math.floor(length / 2) - 1;
  words[commaAt] = `${words[commaAt] ?? 'lorem'},`;
  const text = words.join(' ');
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

function makeSentences(count: number): string[] {
  return Array.from({ length: count }, (_, index) => makeSentence(index));
}

/** Deterministic lorem ipsum text. Count limits depend on the unit. */
export function generateLorem(unit: LoremUnit, count: number): string {
  const max = LOREM_LIMITS[unit];
  if (!Number.isInteger(count) || count < 1 || count > max) {
    throw new Error(`Count must be a whole number from 1 to ${max} for ${unit}.`);
  }
  if (unit === 'words') {
    const words = Array.from({ length: count }, (_, index) => pickWord(index));
    return words.join(' ');
  }
  if (unit === 'sentences') {
    return makeSentences(count).join(' ');
  }
  const perParagraph = 3;
  const paragraphs: string[] = [];
  for (let p = 0; p < count; p += 1) {
    const sentences: string[] = [];
    for (let s = 0; s < perParagraph; s += 1) {
      sentences.push(makeSentence(p * perParagraph + s));
    }
    paragraphs.push(sentences.join(' '));
  }
  return paragraphs.join('\n\n');
}
