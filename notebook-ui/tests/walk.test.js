import { test } from 'node:test'
import assert from 'node:assert/strict'
import { routeFor, poseAt } from '../src/walk.js'
import { authorName, handle, displayName } from '../src/identity.js'

test('Handle and byline are distinct', () => {
  assert.equal(handle, 'sm1leyK')
  assert.equal(displayName(handle), 'Ruikang HUANG')
  assert.equal(displayName('Mason Huang'), authorName)
  assert.equal(displayName('sm1ley-test'), authorName)
  assert.equal(displayName('sm1ley'), authorName)
  assert.equal(displayName('Guest'), 'Guest')
})
// Synthetic geometry fixtures, independent of browser, for testing the path math.
for (const [viewportWidth, viewportHeight] of [
  [320, 640],
  [390, 844],
  [650, 850],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1728, 1117],
]) {
  test('Walking path ' + viewportWidth + ' × ' + viewportHeight, () => {
    const compact = viewportWidth <= 650
    const gutter = Math.max(44, (viewportWidth - 870) / 2)
    const right = viewportWidth - gutter
    const box = {
      left: compact ? viewportWidth / 2 - 52 : right - 204,
      width: compact ? 104 : 152,
      bottom: compact ? 371 : 350,
    }
    const card = {
      right,
      width: right - (compact ? 18 : gutter),
      top: compact ? 406 : 420,
      bottom: 689,
    }
    const rows = { top: 845, bottom: 1570 }
    const pad = { top: 1676, width: card.width, right }
    const route = routeFor({
      box,
      card,
      rows,
      pad,
      viewportWidth,
      viewportHeight,
      pageHeight: compact ? 2263 : 2118,
      offset: 0,
    })
    const start = poseAt(route, 0)
    const end = poseAt(route, route.duration)
    assert.equal(start.scale, 1)
    assert.equal(start.x, 0)
    assert.equal(start.y, 0)
    assert.ok(Math.abs(end.y + box.bottom - pad.top + 3) < 0.01)
    assert.deepEqual(poseAt(route, -20), start)
    assert.deepEqual(poseAt(route, route.duration + 100), end)
    const samples = Array.from({ length: 501 }, (_, i) => (route.duration * i) / 500)
    const poses = samples.map((offset) => poseAt(route, offset))
    assert.ok(poses.some((p) => p.stride > 0.9) && poses.some((p) => p.stride < -0.9))
    assert.ok(poses.some((p) => p.reach > 32))
    for (let i = 500; i >= 0; i--) {
      const offset = samples[i],
        p = poses[i]
      assert.deepEqual(poseAt(route, offset), p)
      assert.deepEqual(poseAt(route, offset, true), start)
      const cx = box.left + box.width / 2 + p.x,
        half = (box.width * p.scale) / 2
      assert.ok(cx - half > 0 && cx + half < viewportWidth)
      const feet = box.bottom + p.y - offset
      assert.ok(feet > 0 && feet < viewportHeight)
      if (i >= 123 && i <= 430) assert.ok(cx - half > right)
      if (i >= 430) assert.ok(box.bottom + p.y - half * 0.875 * 2 >= rows.bottom)
    }
  })
}

import { poseDrawing, inkFor, tapDrawing } from '../src/poses.js'
import { characterLines, revisions, credits } from '../src/copy.js'
test('Character rests at the desk, jumps with both hands up and lies down at the end', () => {
  assert.deepEqual(inkFor(poseDrawing(0)), inkFor('lounge'))
  assert.deepEqual(inkFor(poseDrawing(0.088)), inkFor('airborne'))
  assert.deepEqual(inkFor(poseDrawing(1)), inkFor('nap'))
  assert.ok(poseDrawing(0.088)[1] < poseDrawing(0)[1])
  assert.equal(poseDrawing(1)[3], 0)
})
test('Click sequences are distinct and return to the scroll pose', () => {
  for (let i = 0; i <= 500; i++) {
    const t = i / 500,
      base = poseDrawing(t)
    assert.equal(base.length, 29)
    assert.equal(characterLines(t).length, 3)
    assert.equal(new Set([0, 1, 2].map((n) => tapDrawing(base, n, 0.5).join(' '))).size, 3)
    for (let n = 0; n < 3; n++) {
      for (const k of [0, 0.3, 0.7, 1]) {
        const p = tapDrawing(base, n, k)
        assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(inkFor(p))))
        if (k === 0 || k === 1) assert.ok(p.every((v, i) => Math.abs(v - base[i]) < 1e-8))
      }
    }
  }
})
test('Five interactive edits and seven issue endings', () => {
  assert.equal(Object.keys(revisions).length, 5)
  for (const lines of Object.values(revisions)) assert.equal(new Set(lines).size, 4)
  assert.equal(new Set(Object.values(credits)).size, 7)
})
