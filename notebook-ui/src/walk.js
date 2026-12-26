// Interpolate between the real document landmarks instead of using a clock.
const clamp = (n) => Math.max(0, Math.min(1, n))
const mix = (a, b, k) => a + (b - a) * k
const smooth = (k) => k * k * (3 - 2 * k)
export function routeFor({
  box,
  card,
  rows,
  pad,
  viewportWidth,
  viewportHeight,
  pageHeight,
  offset,
}) {
  const baseX = box.left + box.width / 2,
    baseY = box.bottom
  const gutter = viewportWidth - card.right
  const size = box.width
  const edge = Math.min(65, gutter * 0.76),
    lane = card.right + gutter * 0.48 - baseX
  const perch = card.right - Math.min(118, card.width * 0.22)
  const available = Math.max(1, pageHeight - viewportHeight)
  const goal = pad.top - baseY - 3
  const duration = Math.max(
    1,
    Math.min(
      available,
      Math.max(goal - viewportHeight * 0.13, goal + baseY + offset - viewportHeight * 0.77),
    ),
  )
  return {
    duration,
    size,
    stops: [
      // Scroll fraction, x, feet y, width, hop height on the way to this stop.
      [0, 0, 0, size, 0],
      [0.134, perch - baseX, card.top - baseY - 4, Math.min(104, size * 0.78), 65],
      [0.17, perch - baseX, card.top - baseY - 4, Math.min(104, size * 0.78), 0],
      [0.245, lane, card.top - baseY + 16, edge, 52],
      [0.468, lane, card.bottom - baseY - 18, edge, 0],
      [0.535, lane, rows.top - baseY + 35, edge, 27],
      [0.604, lane, rows.top - baseY + 88, edge, 0],
      [0.86, lane, goal - 20, edge, 0],
      [
        1,
        pad.right - baseX - Math.min(142, pad.width * 0.2),
        goal,
        Math.min(88, (pad.top - rows.bottom) * 0.84),
        12,
      ],
    ],
  }
}
export function poseAt({ duration, size, stops }, offset, reduced = false) {
  const t = reduced ? 0 : clamp(offset / duration)
  let i = 1
  while (i < stops.length - 1 && t > stops[i][0]) i++
  const a = stops[i - 1],
    b = stops[i]
  const k = clamp((t - a[0]) / (b[0] - a[0])),
    eased = smooth(k)
  const x = mix(a[1], b[1], eased)
  const w = mix(a[3], b[3], eased)
  const flight = Math.sin(Math.PI * k)
  const phase = 2 * Math.PI * k * (b[4] ? 1 : Math.max(2, Math.round((b[2] - a[2]) / 75)))
  const stride = Math.sin(phase)
  const lift = b[4] ? flight * b[4] : b[2] === a[2] ? 0 : Math.abs(stride) * Math.min(7, w * 0.12)
  const y = mix(a[2], b[2], b[4] ? k : eased) - lift
  const lean = b[4] ? Math.sign(b[1] - a[1]) * flight * 8 : b[2] === a[2] ? 0 : stride * 5
  return {
    t,
    x,
    y,
    scale: w / size,
    lean,
    stride,
    reach: b[4] ? flight * 36 : 0,
    fade: 1 - clamp(t / 0.078),
  }
}
