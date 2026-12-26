import React, { useEffect, useLayoutEffect, useState, useRef } from 'react'
import { Undo2, X, Check } from 'lucide-react'
import { bubble } from './effects'
function Tool({ eraser }) {
  return (
    <svg
      viewBox="0 0 40 40"
      width="34"
      height="34"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {eraser ? (
        <g transform="rotate(38 20 20)" stroke="#192135">
          <path fill="#fbada5" d="M11 8Q11 4 15 4H27Q30 4 30 8V34H11Z" />
          <path fill="#fff3df" d="M11 20H30V33H11Z" />
          <path d="M25 4V34M11 24H25" />
        </g>
      ) : (
        <g transform="rotate(36 20 20)" stroke="#192135">
          <path d="M15 4L25 4L25 29L20 38L15 29Z" fill="#ffdf8a" />
          <path fill="#517ff3" d="M15 7H25V29L22 27L18 29L15 27Z" />
          <path fill="#ffa297" d="M15 3Q20 1 25 3V9H15Z" />
          <path d="M15 12H25M21 13L20 26M19 35H21L20 38Z" />
        </g>
      )}
    </svg>
  )
}
// Coordinates are relative to the page. Each stroke is one undo step, including erasing.
export default function Drawing({ page, night }) {
  const ref = useRef(),
    tool = useRef(),
    stroke = useRef(),
    key = 'notebook-v3:ink:' + page
  const [mode, setMode] = useState(''),
    [pen, setPen] = useState(0)
  const [lines, setLines] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) || []
    } catch {
      return []
    }
  })
  const [warning, warn] = useState('')
  const colors = ['#2156d9', '#22232c', '#df5046']
  const redraw = () => {
    const canvas = ref.current
    if (!canvas) return
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      d = Math.min(devicePixelRatio || 1, 2, 6200 / h)
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
      canvas.width = Math.round(w * d)
      canvas.height = Math.round(h * d)
    }
    const c = canvas.getContext('2d')
    c.setTransform(d, 0, 0, d, 0, 0)
    c.clearRect(0, 0, w, h)
    c.lineCap = c.lineJoin = 'round'
    for (const { ink, pts } of [...lines, stroke.current].filter(Boolean)) {
      c.globalCompositeOperation = ink === -1 ? 'destination-out' : 'source-over'
      c.strokeStyle = (night ? ['#91baff', '#fff4df', '#fb8a7d'] : colors)[ink] || 'black'
      c.lineWidth = ink === -1 ? 26 : 2.6
      c.beginPath()
      c.moveTo(pts[0] * w, pts[1] * h)
      c.lineTo(pts[0] * w + 0.1, pts[1] * h)
      for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i] * w, pts[i + 1] * h)
      c.stroke()
    }
  }
  useLayoutEffect(() => {
    const ro = new ResizeObserver(redraw)
    ro.observe(ref.current)
    redraw()
    return () => ro.disconnect()
  }, [lines, night])
  useEffect(() => {
    const close = (e) => {
      if (mode && e.key === 'Escape') {
        setMode('')
        tool.current.focus()
      }
    }
    const start = () => setMode('pen')
    window.addEventListener('keydown', close)
    window.addEventListener('startdrawing', start)
    return () => {
      window.removeEventListener('keydown', close)
      window.removeEventListener('startdrawing', start)
    }
  }, [mode])
  function save(value) {
    setLines(value)
    try {
      localStorage.setItem(key, JSON.stringify(value))
      warn('')
    } catch {
      warn('Drawing could not be saved.')
    }
  }
  function draw(e) {
    if (stroke.current?.id !== e.pointerId) return
    const box = ref.current.getBoundingClientRect()
    stroke.current.pts.push(
      +((e.clientX - box.x) / box.width).toFixed(5),
      +((e.clientY - box.y) / box.height).toFixed(5),
    )
    redraw()
  }
  function finish(e) {
    if (stroke.current?.id !== e.pointerId) return
    const { ink, pts } = stroke.current
    stroke.current = null
    save([...lines, { ink, pts }])
  }
  return (
    <div className={'drawing ' + mode}>
      <canvas
        aria-hidden="true"
        ref={ref}
        onPointerDown={(e) => {
          if (e.button !== 0 || stroke.current) return
          ref.current.setPointerCapture(e.pointerId)
          stroke.current = { ink: mode === 'erase' ? -1 : pen, id: e.pointerId, pts: [] }
          draw(e)
          if (
            mode === 'erase' &&
            document.querySelector('.bio h1')?.getBoundingClientRect().bottom > e.clientY &&
            e.clientY > 90
          )
            bubble(page === 'home' ? 'I only just learned to sign that.' : '这可是我刚学会的签名。', e.clientX, e.clientY)
        }}
        onPointerMove={draw}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
      />
      <aside className="pencilBox" aria-label="Doodle tools">
        {!mode && (
          <span className="hint" aria-hidden="true" onClick={() => setMode('pen')}>
            draw anywhere
            <svg
              width="48"
              height="38"
              viewBox="0 0 48 38"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M4 3Q6 28 40 29L29 21M40 29L29 35" />
            </svg>
          </span>
        )}
        <button
          ref={tool}
          aria-label="Pencil"
          title="Draw anywhere on this page. Saved in this browser only."
          aria-pressed={mode === 'pen'}
          onClick={() => setMode(mode === 'pen' ? '' : 'pen')}
        >
          <Tool />
        </button>
        <button
          aria-label="Eraser"
          title="Eraser"
          aria-pressed={mode === 'erase'}
          onClick={() => setMode(mode === 'erase' ? '' : 'erase')}
        >
          <Tool eraser />
        </button>
        {mode && (
          <div className="colors">
            {['Blue', 'Black', 'Red'].map((name, i) => (
              <button
                key={name}
                style={{ '--color': colors[i] }}
                aria-label={name + ' ink'}
                aria-pressed={pen === i && mode === 'pen'}
                onClick={() => {
                  setPen(i)
                  setMode('pen')
                }}
              />
            ))}
          </div>
        )}
        <button
          disabled={!lines.length}
          aria-label="Undo last stroke"
          title="Undo"
          onClick={() => save(lines.slice(0, -1))}
        >
          <Undo2 size={22} />
        </button>
        {mode && (
          <button
            className="done"
            title="Done (Esc)"
            aria-label="Done drawing"
            onClick={() => setMode('')}
          >
            <Check size={20} />
          </button>
        )}
      </aside>
      {mode && (
        <button className="finish" onClick={() => setMode('')}>
          {mode === 'pen' ? 'Draw anywhere' : 'Erase your marks'} · Done <X size={16} />
          <small className="privacyLine">Saved in this browser only.</small>
        </button>
      )}
      {warning && <p role="alert">{warning}</p>}
    </div>
  )
}
