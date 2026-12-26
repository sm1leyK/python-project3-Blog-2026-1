import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderMarkdown } from '../src/markdown.js'

test('Markdown formatting, safe links and highlighted code', () => {
  const html = renderMarkdown('## Test\n\n- **bold**\n- [link](https://example.com)\n\n~~~python\nprint(1)\n~~~')
  for (const part of ['<h2>', '<ul>', '<strong>', 'href="https://example.com"', 'hljs-'])
    assert.ok(html.includes(part))
})
test('Untrusted HTML, tracking images and active links stay inert', () => {
  const html = renderMarkdown('<script>alert(1)</script>\n[x](javascript:alert(1))\n![x](https://example.org/test)')
  assert.doesNotMatch(html, /<script|href="javascript:|<img/)
})
