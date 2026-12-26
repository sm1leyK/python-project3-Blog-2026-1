import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js/lib/core'
import python from 'highlight.js/lib/languages/python'
import javascript from 'highlight.js/lib/languages/javascript'
import css from 'highlight.js/lib/languages/css'
import sql from 'highlight.js/lib/languages/sql'
import bash from 'highlight.js/lib/languages/bash'

for (const [name, grammar] of Object.entries({python, javascript, css, sql, bash}))
  hljs.registerLanguage(name, grammar)

const md = new MarkdownIt({
  html: false, breaks: true,
  highlight(code, lang) {
    return lang && hljs.getLanguage(lang)
      ? hljs.highlight(code, {language: lang, ignoreIllegals: true}).value : ''
  }
})
// Keep remote tracking images out of posts.
md.disable('image')
export const renderMarkdown = text => md.render(text)
