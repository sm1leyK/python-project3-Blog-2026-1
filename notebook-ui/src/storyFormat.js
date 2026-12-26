import MarkdownIt from 'markdown-it'
import { schema, MarkdownParser, defaultMarkdownParser, defaultMarkdownSerializer } from 'prosemirror-markdown'

// Mirror the reader's line breaks. Do not fetch external images or parse raw HTML.
const tokens = new MarkdownIt('commonmark', {html:false}).disable('image')
const parser = new MarkdownParser(schema, tokens, {
  ...defaultMarkdownParser.tokens, softbreak:{node:'hard_break'}
})
export const readStory = text => parser.parse(text)
export const saveStory = doc => doc.textContent.trim() ? defaultMarkdownSerializer.serialize(doc) : ''
