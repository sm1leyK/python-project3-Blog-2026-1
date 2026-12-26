import React, { useLayoutEffect, useState, useRef, useMemo } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { activityFor, localDay } from './activity'
import { dateText, number } from './issues'

const plural = (n, unit) => n + ' ' + unit + (n === 1 ? '' : 's')
export default function Activity({ posts, Link, today = localDay() }) {
  const { days, months, latest, active, count } = useMemo(
    () => activityFor(posts, today),
    [posts, today],
  )
  const [picked, pick] = useState(latest)
  const area = useRef(null)
  const day = days[picked] || days[latest]
  useLayoutEffect(() => {
    const el = area.current
    el.scrollLeft = el.scrollWidth
  }, [])
  function move(e, i) {
    const shifts = {
      ArrowLeft: -7,
      ArrowRight: 7,
      ArrowUp: -1,
      ArrowDown: 1,
      Home: -i,
      End: days.length - i - 1,
    }
    if (!(e.key in shifts)) return
    e.preventDefault()
    const next = Math.max(0, Math.min(days.length - 1, i + shifts[e.key]))
    e.currentTarget.parentElement.children[next].focus()
  }
  return (
    <section className="activity" aria-labelledby="activity-title">
      <div className="sectionHead">
        <h2 id="activity-title">Writing activity</h2>
        <span>
          {plural(count, 'issue')} · {plural(active, 'day')}
        </span>
      </div>
      <div className="calendarBody">
        <div className="weekNames" aria-hidden="true">
          <span>Mon</span>
          <span>Wed</span>
          <span>Fri</span>
        </div>
        <div className="weeks" ref={area} tabIndex={-1}>
          <div className="months" aria-hidden="true">
            {months.map((m) => (
              <span key={m.column} style={{ gridColumn: m.column + 1 }}>
                {m.name}
              </span>
            ))}
          </div>
          <div
            className="squares"
            role="group"
            aria-label="Issues by day. Use the arrow keys to explore."
          >
            {days.map(({ key, items }, i) => (
              <button
                type="button"
                key={key}
                data-level={Math.min(4, items.length)}
                aria-label={dateText(key) + ', ' + plural(items.length, 'issue')}
                aria-pressed={picked === i}
                tabIndex={i === picked ? 0 : -1}
                title={dateText(key) + ' · ' + plural(items.length, 'issue')}
                onKeyDown={(e) => move(e, i)}
                onFocus={() => {
                  pick(i)
                }}
                onClick={() => {
                  pick(i)
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="calendarFoot">
        <span>
          <time dateTime={day.key}>{dateText(day.key)}</time> ·{' '}
          {plural(day.items.length, 'issue')}
        </span>
        <div className="scale" aria-hidden="true">
          Less{' '}
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} data-level={i} />
          ))}{' '}
          More
        </div>
      </div>
      <div className="onThisDay">
        {days[picked]?.items.map((post) => (
          <Link key={post.id} to={'issue/' + post.id}>
            <b>{number(post.id)}</b> {post.title}
            <ArrowUpRight size={16} />
          </Link>
        ))}
      </div>
    </section>
  )
}
