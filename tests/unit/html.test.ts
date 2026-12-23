import { describe, expect, it } from 'vitest';
import { escapeHtml, unescapeHtml } from '../../src/tools/html';

describe('HTML escaping', () => {
  it('escapes the five sensitive characters and leaves the rest', () => {
    expect(escapeHtml(`<a href="x" title='y'>&</a>`)).toBe('&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;');
    expect(escapeHtml('café & 世界')).toBe('café &amp; 世界');
    expect(escapeHtml('')).toBe('');
  });

  it('round-trips escaped text', () => {
    const text = `<script>alert("x" & 'y')</script>`;
    expect(unescapeHtml(escapeHtml(text))).toBe(text);
  });
});

describe('HTML unescaping', () => {
  it('decodes named and numeric entities', () => {
    expect(unescapeHtml('&lt;p&gt;Hi &amp; bye&lt;/p&gt;')).toBe('<p>Hi & bye</p>');
    expect(unescapeHtml('&quot;x&quot; &#39;y&#39; &apos;z&apos;')).toBe(`"x" 'y' 'z'`);
    expect(unescapeHtml('&#65;&#x42;&#x1F600;')).toBe('AB😀');
    expect(unescapeHtml('a&nbsp;b')).toBe('a\u00a0b');
  });

  it('leaves bare ampersands and unknown text alone', () => {
    expect(unescapeHtml('a & b > c')).toBe('a & b > c');
    expect(unescapeHtml('&not-an-entity')).toBe('&not-an-entity');
  });

  it('rejects unknown entities and invalid numeric references', () => {
    expect(() => unescapeHtml('&bogus;')).toThrow(/Unknown HTML entity/);
    expect(() => unescapeHtml('&#x110000;')).toThrow(/Invalid numeric HTML entity/);
    expect(() => unescapeHtml('&#55296;')).toThrow(/Invalid numeric HTML entity/);
  });
});
