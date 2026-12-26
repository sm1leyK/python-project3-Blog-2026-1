// Published dates are calendar dates, not UTC timestamps.
export function localDay(now = new Date()) {
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
export function activityFor(posts, today = localDay()) {
  const byDay = new Map()
  let end = today
  for (const post of posts) {
    if (!byDay.has(post.date)) byDay.set(post.date, [])
    byDay.get(post.date).push(post)
    if (post.date > end) end = post.date
  }
  const date = new Date(end + 'T00:00:00Z')
  date.setUTCDate(date.getUTCDate() - 52 * 7 - date.getUTCDay())
  const days = []
  const months = []
  let count = 0,
    active = 0,
    latest = -1
  for (let i = 0; i < 53 * 7; i++) {
    const key = date.toISOString().slice(0, 10)
    if (key > end) break
    const items = byDay.get(key) || []
    if (items.length) {
      count += items.length
      active++
      latest = i
    }
    const column = i / 7
    if (i % 7 === 0 && date.getUTCDate() <= 7 && column <= 50)
      months.push({
        column,
        name: date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }),
      })
    days.push({ key, items })
    date.setUTCDate(date.getUTCDate() + 1)
  }
  return { days, months, latest: latest < 0 ? days.length - 1 : latest, active, count }
}
