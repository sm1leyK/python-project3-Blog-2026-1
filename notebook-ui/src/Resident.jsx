import React, {useEffect, useRef, useState} from 'react'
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

export function MarginWalker({reading}) {
  const rail = useRef(null)
  const [pose,setPose] = useState('lounge')
  useEffect(()=>{
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let timer
    function move(){
      const progress = Math.min(1,Math.max(0,scrollY / Math.max(1,document.documentElement.scrollHeight-innerHeight)))
      rail.current.style.left = media.matches ? '0%' : (progress*100)+'%'
      rail.current.style.setProperty("--progress",media.matches ? 0 : progress)
      clearTimeout(timer)
      if(media.matches || progress >= .995) return setPose('lounge')
      setPose(['stepA','airborne','stepB','land'][Math.floor(scrollY/40)%4] || 'ready')
      timer = setTimeout(()=>setPose('lounge'),220)
    }
    move()
    window.addEventListener('scroll',move,{passive:true})
    media.addEventListener('change',move)
    return ()=>{
      clearTimeout(timer)
      window.removeEventListener('scroll',move)
      media.removeEventListener('change',move)
    }
  },[])
  return <div aria-hidden="true" className={'marginTrack'+(reading?' readingTrack':'')}>
    <div ref={rail}><Figure pose={pose}/></div>
  </div>
}
