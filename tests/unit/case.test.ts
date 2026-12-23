import { describe, expect, it } from 'vitest';
import {
  splitWords,
  toCamelCase,
  toConstantCase,
  toKebabCase,
  toPascalCase,
  toSentenceCase,
  toSnakeCase,
  toTitleCase,
} from '../../src/tools/case';

describe('splitWords', () => {
  it('splits separators, camelCase and acronym boundaries', () => {
    expect(splitWords('hello world')).toEqual(['hello', 'world']);
    expect(splitWords('helloWorld')).toEqual(['hello', 'World']);
    expect(splitWords('HTTPServer2')).toEqual(['HTTP', 'Server2']);
    expect(splitWords('  foo_bar-baz.qux  ')).toEqual(['foo', 'bar', 'baz', 'qux']);
    expect(splitWords('   ')).toEqual([]);
  });
});

describe('case conversions', () => {
  const input = 'hello World_test-value 2';

  it('converts to camelCase and PascalCase', () => {
    expect(toCamelCase(input)).toBe('helloWorldTestValue2');
    expect(toPascalCase(input)).toBe('HelloWorldTestValue2');
    expect(toCamelCase('HTTPServer')).toBe('httpServer');
  });

  it('converts to snake_case, kebab-case and CONSTANT_CASE', () => {
    expect(toSnakeCase(input)).toBe('hello_world_test_value_2');
    expect(toKebabCase(input)).toBe('hello-world-test-value-2');
    expect(toConstantCase(input)).toBe('HELLO_WORLD_TEST_VALUE_2');
  });

  it('converts to Title Case and Sentence case', () => {
    expect(toTitleCase(input)).toBe('Hello World Test Value 2');
    expect(toSentenceCase('HELLO WORLD. AGAIN')).toBe('Hello world again');
    expect(toTitleCase('café au lait')).toBe('Café Au Lait');
  });

  it('returns an empty string when there are no words', () => {
    for (const convert of [toCamelCase, toPascalCase, toSnakeCase, toKebabCase, toConstantCase, toTitleCase, toSentenceCase]) {
      expect(convert('   --- ')).toBe('');
    }
  });
});
