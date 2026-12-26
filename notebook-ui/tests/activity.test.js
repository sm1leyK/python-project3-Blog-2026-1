import { test } from 'node:test'
import assert from 'node:assert/strict'
import { activityFor, localDay } from '../src/activity.js'

test('One day can contain several issues and link to each one', () => {
  const recent = [
    { id: 3, date: '2026-12-22' },
    { id: 2, date: '2026-12-22' },
  ]
  const posts = [...recent, { id: 1, date: '2026-12-19' }]
  const cal = activityFor(posts, '2026-12-22')
  assert.equal(cal.active, 2)
  assert.equal(cal.count, 3)
  assert.deepEqual(cal.days[cal.latest].items, recent)
  assert.equal(cal.days[cal.latest - 1].items.length, 0)
  assert.equal(cal.latest % 7, 2)
})
test('Calendar spans 53 columns, with no days after today and no expired posts counted', () => {
  for (const date of ['2026-12-22', '2027-01-01', '2024-02-29', '2026-12-20', '2026-12-26']) {
    const result = activityFor([{ date: '2020-04-01' }], date)
    assert.equal(result.days.at(-1).key, date)
    assert.equal(new Date(result.days[0].key).getUTCDay(), 0)
    assert.equal(Math.ceil(result.days.length / 7), 53)
    assert.equal(result.count, 0)
    assert.equal(result.active, 0)
    assert.equal(result.latest, result.days.length - 1)
  }
})
test('Dates are local publication days, including around midnight', () => {
  assert.equal(localDay(new Date(2026, 11, 22, 0, 2)), '2026-12-22')
  assert.equal(localDay(new Date(2026, 11, 22, 23, 59)), '2026-12-22')
})
test('A new issue lights today without changing the seven original days', () => {
  const posts = ['12-19', '12-14', '12-08', '11-30', '11-23', '11-16', '11-09'].map((d) => ({
    date: '2026-' + d,
  }))
  const first = activityFor(posts, '2026-12-22')
  const second = activityFor([{ date: '2026-12-22' }, ...posts], '2026-12-22')
  assert.equal(first.active, 7)
  assert.equal(second.active, 8)
  assert.equal(second.days.at(-1).items.length, 1)
})
