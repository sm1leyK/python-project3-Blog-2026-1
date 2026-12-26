import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { number } from './issues'
import { reduce } from './effects'

// Use a real scroll container so a paused strip is still swipeable.
export default function IssueTape({ posts, Link }) {
  const rail = useRef(null)
  const [copies, setCopies] = useState(2)
  const [paused, setPaused] = useState(false)
  const [resting, setResting] = useState(false)
  const [focused, setFocused] = useState(false)
  const [reduced, setReduced] = useState(reduce)
  const [inView, setInView] = useState(false)
  const period = useRef(0)
  useLayoutEffect(() => {
    const el = rail.current
    const measure = () => {
      period.current = el.firstElementChild.offsetWidth
      if (period.current) setCopies(Math.ceil(el.clientWidth / period.current) + 1)
    }
    const size = new ResizeObserver(measure)
    size.observe(el)
    size.observe(el.firstElementChild)
    const view = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    view.observe(el)
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(motion.matches)
    motion.addEventListener('change', sync)
    measure()
    return () => {
      size.disconnect()
      view.disconnect()
      motion.removeEventListener('change', sync)
    }
  }, [])
  useEffect(() => {
    if (paused || resting || focused || reduced || !inView) return
    const el = rail.current
    let x = el.scrollLeft,
      last = performance.now(),
      frame
    const tick = (now) => {
      if (period.current) {
        x = (x + Math.max(0, Math.min(64, now - last)) * 0.033) % period.current
        el.scrollLeft = x
      }
      last = now
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [paused, resting, focused, reduced, inView])
  const label = paused ? 'Play issue ticker' : 'Pause issue ticker'
  return (
    <aside className="issueTape" aria-label="Issue ticker" data-silent="">
      <div className="strip">
        {!reduced && (
          <button
            type="button"
            onClick={() => setPaused(!paused)}
            title={label}
            aria-label={label}
          >
            {paused ? (
              <Play size={15} fill="currentColor" />
            ) : (
              <Pause size={15} fill="currentColor" />
            )}
          </button>
        )}
        <div
          ref={rail}
          className="issueRail"
          onPointerEnter={(e) => e.pointerType === 'mouse' && setResting(true)}
          onPointerLeave={() => setResting(false)}
          onPointerDown={(e) => e.pointerType !== 'mouse' && setPaused(true)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        >
          {Array.from({ length: reduced ? 1 : copies }, (_, i) => (
            <div key={i} className="roll" aria-hidden={i > 0 || undefined}>
              {posts.map((p) => (
                <Link to={'issue/' + p.id} key={p.id} tabIndex={i ? -1 : 0}>
                  <svg
                    viewBox="0 0 28 24"
                    aria-hidden="true"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                  >
                    <path strokeWidth="3.6" d="M8 5l.2 1M19 4l.2 1" />
                    <path strokeWidth="2.7" d="M3 13Q13 29 25 10" />
                  </svg>
                  <b>{number(p.id)}</b>
                  <span>{p.title}</span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}
