export const reduce = () => matchMedia('(prefers-reduced-motion:reduce)').matches
export function point(e) {
  if (e.detail) return [e.clientX, e.clientY]
  const r = (e.currentTarget instanceof Element ? e.currentTarget : e.target).getBoundingClientRect()
  return [r.x + r.width / 2, r.y + r.height / 2]
}
let timer
export function bubble(line, x = innerWidth / 2, y = 70) {
  clearTimeout(timer)
  document.querySelector('.quip')?.remove()
  const n = document.createElement('span')
  n.className = 'quip'
  n.setAttribute('role', 'status')
  n.textContent = line
  n.lang = /[\u3400-\u9fff]/.test(line) ? 'zh-CN' : 'en'
  document.body.append(n)
  n.style.left =
    Math.max(10, Math.min(x - n.offsetWidth / 2, innerWidth - 18 - n.offsetWidth)) + 'px'
  n.style.top = Math.max(8, Math.min(innerHeight - n.offsetHeight - 12, y < n.offsetHeight + 38 ? y + 26 : y - n.offsetHeight - 21)) + 'px'
  timer = setTimeout(() => n.remove(), 2400)
  return n
}
const active = () => !reduce() && !document.querySelector('body.quiet,.focusReading')
let count = 0,
  tap = 0
export function onTap(e) {
  if (
    !active() ||
    e.target.closest(
      '.prose,input,textarea,form,.readerBar,.pad,.drawing,header button,header nav,[data-silent]',
    ) ||
    !getSelection()?.isCollapsed
  )
    return
  const [x, y] = point(e)
  if (e.target.closest('.logo')) {
    bubble(
      (location.pathname === '/' ? ['I signed it myself.', 'That dot is an eye.', 'You just poked me in it.'] : ['这可是我亲手签的。', '那个点是眼睛。', '你刚刚戳到我眼睛了。'])[count++ % 3],
      x,
      y,
    )
  } else if (!e.target.closest('button,a') && ++tap % 3 === 1) {
    const n = document.createElement('span')
    n.setAttribute('aria-hidden', 'true')
    n.textContent = tap % 2 ? '✳' : '☆'
    n.className = 'spark'
    n.style.left = x + 'px'
    n.style.top = y + 'px'
    document.body.append(n)
    setTimeout(() => n.remove(), 700)
  }
}
export function turn(change) {
  const animate = active()
  change()
  if (animate)
    document.querySelector('main')?.animate(
      [
        { opacity: 0.55, transform: 'translateY(-7px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 230 },
    )
}
export function expandPanel(source, change) {
  const art = source?.querySelector('.art')
  if (!art || !active()) {
    change()
    return
  }
  const from = art.getBoundingClientRect()
  change()
  const dest = document.querySelector('.storyArt .art')
  if (!dest) return
  const to = dest.getBoundingClientRect()
  if (!to.width || !from.width) return
  dest.animate(
    [
      {
        transform:
          'translate(' +
          (from.x - to.x) +
          'px,' +
          (from.y - to.y) +
          'px) rotate(-4deg) scale(' +
          from.width / to.width +
          ')',
        transformOrigin: '0 0',
      },
      { transform: 'none', transformOrigin: '0 0' },
    ],
    { duration: 390, easing: 'cubic-bezier(.22,.78,.22,1)' },
  )
}
