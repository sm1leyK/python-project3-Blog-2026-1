import React, { useLayoutEffect, useRef } from 'react'
import { routeFor, poseAt } from './walk'
import { bubble, point } from './effects'

import { inkFor, poseDrawing, tapDrawing } from './poses'
import { characterLines, invitation } from './copy'

// Each limb is a separate pen stroke. The face can turn without rotating the page.
export function Figure({ pose = 'wave' }) {
  const ink = inkFor(pose)
  return (
    <svg
      className="smileInk"
      viewBox="0 0 160 140"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g className="face" transform={ink.face}>
        <path className="eyes" strokeWidth="7.2" d={ink.eyes} />
        <path className="grin" strokeWidth="5.3" d={ink.mouth} />
      </g>
      {ink.limbs.map((d, i) => (
        <path className="limb" d={d} key={i} strokeWidth={i < 2 ? 5.6 : 6.3} />
      ))}
      <path
        className="whoosh"
        d="M2 73l12 -5m-4 19 10-3m113 36 14 4m-19 5 8 7"
        stroke="var(--blue)"
        strokeWidth="2.6"
      />
      <g className="zzz" stroke="var(--blue)" strokeWidth="3.2">
        <path d="M62 59l10-3-6 13 12-4M81 40l16-6-9 19 18-6M108 18l20-7-12 23 22-8" />
      </g>
    </svg>
  )
}
export function Walk() {
  const anchor = useRef(null)
  const walker = useRef(null)
  const count = useRef(0)
  const perform = useRef(null)
  useLayoutEffect(() => {
    const slot = anchor.current,
      person = walker.current
    const page = slot.closest('main')
    const note = page.querySelector('.latest'),
      shelf = page.querySelector('.shelf'),
      calendar = page.querySelector('.activity'),
      end = page.querySelector('.pad')
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let path,
      frame,
      tap = null,
      cur = 0
    const face = person.querySelector('.face'),
      eyes = person.querySelector('.eyes'),
      grin = person.querySelector('.grin')
    const limbs = person.querySelectorAll('.limb')
    perform.current = (e) => {
      const variant = count.current++ % 3
      bubble(characterLines(cur)[variant], ...point(e))
      if (motion.matches) return
      tap = { variant, started: performance.now() }
      if (!frame) frame = requestAnimationFrame(render)
    }
    function measure() {
      const box = slot.getBoundingClientRect(),
        card = note.getBoundingClientRect()
      const rows = shelf.getBoundingClientRect(),
        pad = end.getBoundingClientRect()
      path = routeFor({
        box,
        card,
        rows: { top: rows.top, bottom: calendar.getBoundingClientRect().bottom },
        pad,
        viewportWidth: document.documentElement.clientWidth,
        viewportHeight: innerHeight,
        pageHeight: document.documentElement.scrollHeight,
        offset: scrollY,
      })
      if (frame) cancelAnimationFrame(frame)
      render()
    }
    function render() {
      frame = 0
      const { x, y, scale, lean, t, reach, fade } = poseAt(path, scrollY, motion.matches)
      cur = t
      if (motion.matches) tap = null
      let drawing = poseDrawing(t),
        lift = 0,
        tilt = 0,
        streaks = reach / 36
      if (tap) {
        const k = Math.min(1, (performance.now() - tap.started) / 940)
        drawing = tapDrawing(drawing, tap.variant, k)
        const bounce = Math.sin(Math.PI * Math.max(0, Math.min(1, (k - 0.2) / 0.54)))
        lift = bounce * (tap.variant === 1 ? 12 : 45)
        tilt = bounce * (tap.variant === 2 ? -19 : 9)
        streaks = bounce
        if (k < 1) frame = requestAnimationFrame(render)
        else tap = null
      }
      const ink = inkFor(drawing)
      face.setAttribute('transform', ink.face)
      eyes.setAttribute('d', ink.eyes)
      grin.setAttribute('d', ink.mouth)
      limbs.forEach((el, i) => el.setAttribute('d', ink.limbs[i]))
      person.style.transform =
        'translate3d(' +
        x +
        'px,' +
        (y - lift) +
        'px,0) scale(' +
        scale +
        ') rotate(' +
        (lean + tilt) +
        'deg)'
      person.style.setProperty('--motion-lines', streaks)
      person.style.setProperty('--sleep', tap ? 0 : Math.min(1, Math.max(0, (t - 0.966) / 0.034)))
      slot.style.setProperty('--fade', fade)
    }
    function update() {
      tap = null
      if (!frame) frame = requestAnimationFrame(render)
    }
    const observer = new ResizeObserver(measure)
    for (const node of [slot, page, note, shelf, calendar, end, document.body]) observer.observe(node)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', measure)
    motion.addEventListener('change', measure)
    measure()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', measure)
      motion.removeEventListener('change', measure)
      cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <div ref={anchor} className="walkSlot">
      <span className="invitation">
        {invitation}
        <svg
          viewBox="0 0 62 45"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 3 C-1 31 31 32 29 18 C27 8 5 36 52 36 L43 28 M52 36 L42 42" />
        </svg>
      </span>
      <button
        className="walker"
        ref={walker}
        aria-label="Say hi to sm1leyK"
        onClick={(e) => perform.current?.(e)}
      >
        <Figure pose="lounge" />
      </button>
      <svg className="ground" viewBox="0 0 164 13" fill="none" aria-hidden="true">
        <path
          d="M4 6Q62 3 158 7M52 10Q81 9 120 10"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2.1"
        />
      </svg>
    </div>
  )
}
