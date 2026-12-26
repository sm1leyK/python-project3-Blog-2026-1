import {Polish} from "./Resident"
import React, { useLayoutEffect, useRef, useState } from 'react'
import { EditorView } from 'prosemirror-view'
import { EditorState } from 'prosemirror-state'
import { schema } from 'prosemirror-markdown'
import { baseKeymap, toggleMark, setBlockType, wrapIn, lift, chainCommands, exitCode } from 'prosemirror-commands'
import { keymap } from 'prosemirror-keymap'
import { history, undo, redo } from 'prosemirror-history'
import { inputRules, wrappingInputRule, textblockTypeInputRule } from 'prosemirror-inputrules'
import { wrapInList, splitListItem, liftListItem, sinkListItem } from 'prosemirror-schema-list'
import { Bold, Italic, Heading2, List, ListOrdered, Quote, CodeXml, Link, Undo2, Redo2 } from 'lucide-react'
import { readStory, saveStory } from './storyFormat'

const {nodes:n, marks:m} = schema
function active(state, type) {
  const {from,to,$from,empty} = state.selection
  if (type in m) return empty
    ? !!m[type].isInSet(state.storedMarks || $from.marks())
    : state.doc.rangeHasMark(from,to,m[type])
  for (let i=$from.depth;i>0;i--) if ($from.node(i).type === n[type]) return true
  return false
}
const block = (name, attrs) => (state,dispatch) =>
  (active(state,name) ? setBlockType(n.paragraph) : setBlockType(n[name],attrs))(state,dispatch)
const list = name => (state,dispatch) =>
  (active(state,name) ? liftListItem(n.list_item) : wrapInList(n[name]))(state,dispatch)
function link(state, dispatch) {
  if (active(state,'link')) return toggleMark(m.link)(state,dispatch)
  const href = window.prompt('Link address', 'https://')?.trim()
  if (!href) return false
  if (!/^https?:\/\/[^\s]+$/i.test(href)) {
    window.alert('Enter an http or https address.')
    return false
  }
  if (!state.selection.empty) return toggleMark(m.link,{href})(state,dispatch)
  dispatch(state.tr.replaceSelectionWith(schema.text(href,[m.link.create({href})]),false))
  return true
}
const tools = [
  [Undo2,'Undo',undo], [Redo2,'Redo',redo],
  [Heading2,'Heading',block('heading',{level:2}),'heading'],
  [Bold,'Bold',toggleMark(m.strong),'strong'], [Italic,'Italic',toggleMark(m.em),'em'],
  [List,'Bullet list',list('bullet_list'),'bullet_list'],
  [ListOrdered,'Numbered list',list('ordered_list'),'ordered_list'],
  [Quote,'Quote',(state,dispatch)=>(active(state,'blockquote')?lift:wrapIn(n.blockquote))(state,dispatch),'blockquote'],
  [CodeXml,'Code block',block('code_block'),'code_block'], [Link,'Link',link,'link']
]
function plugins() {
  return [history(), inputRules({rules:[
    wrappingInputRule(/^[-*] $/,n.bullet_list), wrappingInputRule(/^1\. $/,n.ordered_list),
    wrappingInputRule(/^> $/,n.blockquote),textblockTypeInputRule(/^## $/,n.heading,{level:2})
  ]}),keymap({
    'Mod-b':toggleMark(m.strong),'Mod-i':toggleMark(m.em),'Mod-k':link,
    'Mod-z':undo,'Mod-Shift-z':redo,'Mod-y':redo,
    Enter:splitListItem(n.list_item),Tab:sinkListItem(n.list_item),'Shift-Tab':liftListItem(n.list_item),
    'Shift-Enter':chainCommands(exitCode,(state,dispatch)=>{
      dispatch(state.tr.replaceSelectionWith(n.hard_break.create()).scrollIntoView())
      return true
    })
  }),keymap(baseKeymap)]
}

export default function StoryEditor({value, onChange}) {
  const mount = useRef(), editor = useRef(), change = useRef(onChange)
  change.current = onChange
  const initial = useRef(value)
  const [state, show] = useState(null)
  useLayoutEffect(() => {
    const view = new EditorView(mount.current,{
      state:EditorState.create({doc:readStory(initial.current),plugins:plugins()}),
      attributes:{role:'textbox','aria-label':'Story','aria-multiline':'true',spellcheck:'true'},
      // Paste as plain text to keep external styles and images out.
      handlePaste(view,event) {
        const data=event.clipboardData
        if (!data || !data.getData('text/html')) return false
        view.pasteText(data.getData('text/plain'))
        return true
      },
      dispatchTransaction(tr) {
        const next = view.state.apply(tr)
        view.updateState(next)
        show(next)
        if (tr.docChanged) change.current(saveStory(next.doc))
      }
    })
    editor.current=view
    show(view.state)
    return ()=>view.destroy()
  },[])
  return <div className="storyPaper">
    <div role="group" aria-label="Formatting" className="wordTools">
      {tools.map(([Icon,label,run,type])=><button key={label} type="button" aria-label={label}
        title={label} aria-pressed={type && state ? active(state,type) : undefined}
        disabled={!type && state ? !run(state) : false}
        onMouseDown={e=>e.preventDefault()} onClick={()=>{
          const view=editor.current
          run(view.state,view.dispatch,view)
          view.focus()
        }}><Icon size={17}/></button>)}
      <Polish/>
    </div>
    <div ref={mount} className="writingSurface"/>
    <input type="hidden" name="text" value={value}/>
  </div>
}
