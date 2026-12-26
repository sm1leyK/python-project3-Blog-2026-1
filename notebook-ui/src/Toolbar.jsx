import React from 'react'

const tools = [
  ['H2','Heading','## ',''],['B','Bold','**','**'],['I','Italic','*','*'],
  ['•','List','- ',''],['1.','Numbered list','1. ',''],['❞','Quote','> ',''],
  ['<>','Code block','~~~python\n','\n~~~'],['↗','Link','[','](https://example.com)'],
]
export default function Toolbar({input, update}) {
  function insert(label, left, right) {
    const el = input.current
    const {selectionStart:start, selectionEnd:end, value} = el
    const text = value.slice(start,end) || label
    if (['Heading','List','Numbered list','Quote','Code block'].includes(label)) {
      if (start && value[start-1] !== '\n') left = '\n' + left
      if (end < value.length && value[end] !== '\n') right += '\n'
    }
    update('body', value.slice(0,start) + left + text + right + value.slice(end))
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start+left.length, start+left.length+text.length)
    })
  }
  return <div role="group" aria-label="Formatting" className="formatBar">
    {tools.map(([icon,label,left,right]) => <button key={label} type="button" aria-label={label} title={label}
      onClick={()=>insert(label,left,right)}>{icon}</button>)}
  </div>
}
