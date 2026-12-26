import React, {useEffect, useState} from 'react'
import {Figure} from './Smiley'

const replies = [
  ['hang','你自己的博客，问我？'],
  ['airborne','自己写吧，别一股 AI 味。'],
  ['ready','这个网站都是 AI 帮忙写的，文章你就自己写吧。'],
  ['lounge','我下班了。'],
  ['nap','Zzz…'],
  ['airborne','你是真的很闲。'],
  ['land','第七次了。'],
  ['lounge','我看着你写，行了吧？'],
  ['ready','再点一下试试。'],
  ['wave','你已经点了十次了，这些时间够写一段了。'],
]

// Local gag only. No access to the draft or editor state.
export function Polish() {
  const [count, setCount] = useState(0)
  const [open, setOpen] = useState(false)
  const [below, setBelow] = useState(false)
  const [pose, line] = replies[(count || 1)-1]
  useEffect(()=>{
    if (!open) return
    const close = () => setOpen(false)
    const escape = e => { if (e.key === 'Escape') close() }
    const timer = setTimeout(close, 3900)
    document.addEventListener('keydown', escape)
    document.addEventListener('beforeinput', close)
    return ()=>{
      clearTimeout(timer)
      document.removeEventListener('keydown', escape)
      document.removeEventListener('beforeinput', close)
    }
  },[open,count])
  return <span className="polish">
    <button type="button" aria-label="AI polish" title="AI polish" data-silent
      onMouseDown={e=>e.preventDefault()} onClick={e=>{
        setBelow(e.currentTarget.getBoundingClientRect().top < 115)
        setCount(n=>n%replies.length+1)
        setOpen(true)
      }}>AI</button>
    <span role="status" lang="zh-CN" className={'retort'+(below?' below':'')}>
      {open && <span key={count} className="popOut">
        <span>{line}</span><Figure pose={pose}/>
      </span>}
    </span>
  </span>
}
