// Each drawing contains a face [x,y,tilt,eye openness,smile] and four pen strokes.
// A stroke runs from a shoulder/hip through the bend to its tip. Coordinates in 160 × 140.
const art = {
  lounge: [
    55, 81, -9, 1, 1, 37, 108, 25, 130, 7, 131, 80, 106, 72, 131, 52, 131, 99, 115, 114, 113, 122,
    79, 117, 124, 139, 119, 152, 92,
  ],
  ready: [
    81, 64, 6, 1, 0.6, 56, 88, 37, 98, 36, 129, 109, 84, 132, 99, 134, 123, 72, 107, 48, 125, 66,
    132, 91, 105, 114, 122, 102, 132,
  ],
  airborne: [
    77, 30, -7, 1, 1.4, 48, 60, 20, 51, 12, 18, 107, 55, 138, 40, 142, 10, 69, 93, 71, 119, 39,
    123, 90, 91, 117, 88, 135, 106,
  ],
  land: [
    79, 85, 3, 0.1, 0.82, 53, 107, 32, 121, 11, 125, 108, 103, 127, 121, 149, 124, 70, 119, 42,
    136, 58, 135, 91, 117, 122, 135, 102, 135,
  ],
  stepA: [
    84, 29, 10, 1, 0.86, 51, 63, 43, 43, 15, 39, 109, 69, 126, 82, 146, 54, 74, 96, 59, 124, 28,
    110, 95, 95, 118, 100, 116, 133,
  ],
  stepB: [
    76, 29, -7, 1, 1, 53, 62, 29, 84, 13, 56, 108, 57, 120, 39, 142, 36, 68, 94, 48, 99, 45, 133,
    89, 94, 112, 125, 137, 105,
  ],
  dive: [
    58, 62, -22, 1, 0.6, 35, 88, 10, 101, 11, 129, 87, 80, 76, 109, 57, 120, 110, 63, 112, 35,
    105, 16, 121, 74, 145, 48, 150, 30,
  ],
  hang: [
    82, 64, 7, 1, 0.55, 52, 67, 24, 46, 22, 10, 113, 74, 138, 50, 135, 11, 71, 107, 68, 127, 51,
    133, 96, 110, 105, 125, 123, 123,
  ],
  nap: [
    52, 90, 6, 0, 0.5, 34, 115, 29, 128, 10, 131, 81, 114, 68, 130, 48, 130, 97, 118, 119, 110,
    131, 88, 110, 127, 136, 130, 151, 115,
  ],
  wave: [
    77, 29, -4, 1, 1, 46, 63, 30, 53, 14, 75, 108, 62, 140, 47, 139, 13, 68, 94, 52, 110, 53, 134,
    87, 94, 99, 113, 98, 133,
  ],
}
const blend = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t)
const ease = (t) => t * t * (3 - 2 * t)
const keyframes = [
  [0, 'lounge'],
  [0.039, 'ready'],
  [0.088, 'airborne'],
  [0.134, 'land'],
  [0.162, 'lounge'],
  [0.189, 'ready'],
  [0.209, 'airborne'],
  [0.245, 'stepA'],
  [0.468, 'stepA'],
  [0.534, 'hang'],
  [0.555, 'hang'],
  [0.604, 'stepB'],
  [0.86, 'stepB'],
  [0.897, 'dive'],
  [0.966, 'land'],
  [1, 'nap'],
]
export function poseDrawing(t) {
  let i = 1
  while (i < keyframes.length - 1 && keyframes[i][0] < t) i++
  const [a, from] = keyframes[i - 1],
    [b, to] = keyframes[i]
  const k = Math.max(0, Math.min(1, (t - a) / (b - a)))
  if (from === to && from.startsWith('step')) {
    const other = from === 'stepA' ? 'stepB' : 'stepA'
    return blend(
      art[from],
      art[other],
      0.5 - 0.5 * Math.cos(2 * Math.PI * k * (from === 'stepA' ? 3 : 4)),
    )
  }
  return blend(art[from], art[to], ease(k))
}
// A tap is a short self-contained performance. Any scroll immediately takes over again.
export function tapDrawing(base, variant, k) {
  const frames = [
    ['ready', 'airborne', 'land'],
    ['land', 'wave', 'lounge'],
    ['ready', 'dive', 'nap'],
  ][variant]
  const parts = [base, ...frames.map((f) => art[f]), base]
  const i = Math.min(3, Math.floor(k * 4))
  return blend(parts[i], parts[i + 1], ease(k * 4 - i))
}
function stroke([x, y, bx, by, tx, ty], side) {
  // Taper the return stroke to preserve the open loop of the original felt-tip drawing.
  const dx = tx - x,
    dy = ty - y
  const norm = Math.max(1, Math.hypot(dx, dy))
  const nx = (side * dy) / norm,
    ny = (-side * dx) / norm
  return (
    'M' +
    (x + nx * 5) +
    ' ' +
    (y + ny * 5) +
    ' Q' +
    (bx + nx * 9) +
    ' ' +
    (by + ny * 9) +
    ' ' +
    tx +
    ' ' +
    ty +
    ' Q' +
    (bx - nx * 9) +
    ' ' +
    (by - ny * 9) +
    ' ' +
    (x - nx * 5) +
    ' ' +
    (y - ny * 5)
  )
}
export function inkFor(input) {
  const p = typeof input === 'string' ? art[input] : input
  const [x, y, angle, open, smile] = p
  const eyes = [-16, 16].map(
    (x, i) =>
      'M' +
      (x - 5 * (1 - open)) +
      ' ' +
      (i ? -1 : 1) +
      ' q' +
      (5 * (1 - open) + 0.1) +
      ' ' +
      3 * (1 - open) +
      ' ' +
      (10 * (1 - open) + 0.2) +
      ' ' +
      (0.2 + open * 1.9),
  )
  return {
    face: 'translate(' + x + ' ' + y + ') rotate(' + angle + ')',
    eyes: eyes.join(' '),
    mouth: 'M-17 14 Q-1 ' + (14 + smile * 30) + ' 18 12',
    limbs: [5, 11, 17, 23].map((pos, i) => stroke(p.slice(pos, pos + 6), i % 2 ? 1 : -1)),
  }
}

export function morphDrawing(from, to, k) {
  return blend(art[from], art[to], ease(k))
}
