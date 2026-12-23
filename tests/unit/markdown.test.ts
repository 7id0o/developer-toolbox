import { describe, expect, it } from 'vitest';
import { markdownToHtml } from '../../src/tools/markdown';

describe('Markdown to HTML', () => {
  it('converts headings, paragraphs and inline formatting', () => {
    expect(markdownToHtml('')).toBe('');
    expect(markdownToHtml('   \n\n')).toBe('');
    expect(markdownToHtml('# Hello')).toBe('<h1>Hello</h1>');
    expect(markdownToHtml('## Title ##')).toBe('<h2>Title</h2>');
    expect(markdownToHtml('# C#')).toBe('<h1>C#</h1>');
    expect(markdownToHtml('Hello **bold** and *italic* with `code`.')).toBe(
      '<p>Hello <strong>bold</strong> and <em>italic</em> with <code>code</code>.</p>',
    );
    expect(markdownToHtml('hello _world_ and __bold__')).toBe('<p>hello <em>world</em> and <strong>bold</strong></p>');
    expect(markdownToHtml('snake_case_name stays')).toBe('<p>snake_case_name stays</p>');
    expect(markdownToHtml('~~old~~ and \\*literal\\*')).toBe('<p><del>old</del> and *literal*</p>');
    expect(markdownToHtml('line one\nline two')).toBe('<p>line one\nline two</p>');
    expect(markdownToHtml('`**not bold**`')).toBe('<p><code>**not bold**</code></p>');
  });

  it('converts links and escapes unsafe HTML', () => {
    expect(markdownToHtml('See [Example](https://example.com/a?b=1&c=2).')).toBe(
      '<p>See <a href="https://example.com/a?b=1&amp;c=2">Example</a>.</p>',
    );
    expect(markdownToHtml('[x](javascript:alert)')).toBe('<p><a href="#">x</a></p>');
    expect(markdownToHtml('<script>alert(1)</script>')).toBe('<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>');
    expect(markdownToHtml('**<b>safe</b>**')).toBe('<p><strong>&lt;b&gt;safe&lt;/b&gt;</strong></p>');
  });

  it('converts lists, quotes, rules and code blocks', () => {
    expect(markdownToHtml('- one\n- **two**')).toBe('<ul>\n<li>one</li>\n<li><strong>two</strong></li>\n</ul>');
    expect(markdownToHtml('1. first\n2. second')).toBe('<ol>\n<li>first</li>\n<li>second</li>\n</ol>');
    expect(markdownToHtml('> quoted **text**')).toBe('<blockquote>\n<p>quoted <strong>text</strong></p>\n</blockquote>');
    expect(markdownToHtml('---')).toBe('<hr>');
    expect(markdownToHtml('```js\nconst x = 1 < 2;\n```')).toBe(
      '<pre><code class="language-js">const x = 1 &lt; 2;\n</code></pre>',
    );
    expect(markdownToHtml('```\nplain\n```')).toBe('<pre><code>plain\n</code></pre>');
    expect(markdownToHtml('# Title\n\nText\n\n- item')).toBe('<h1>Title</h1>\n<p>Text</p>\n<ul>\n<li>item</li>\n</ul>');
  });
});
