// Run: npm test (Node's built-in runner)
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { buildSessions, MAX_SESSION_MS, minutesByApp, type RawUsageEvent } from './sessions.ts'

const M = 60_000
const ev = (type: RawUsageEvent['type'], time: number, pkg = ''): RawUsageEvent => ({ pkg, time, type })

test('foreground then background makes one session', () => {
  const s = buildSessions([ev('fg', 0, 'tg'), ev('bg', 10 * M, 'tg')], 60 * M)
  assert.deepEqual(s, [{ end: 10 * M, pkg: 'tg', start: 0 }])
})

test('switching apps closes the previous session', () => {
  const s = buildSessions([ev('fg', 0, 'tg'), ev('fg', 5 * M, 'phantom'), ev('bg', 7 * M, 'phantom')], 60 * M)
  assert.deepEqual(s, [
    { end: 5 * M, pkg: 'tg', start: 0 },
    { end: 7 * M, pkg: 'phantom', start: 5 * M },
  ])
})

test('screen off closes the session', () => {
  const s = buildSessions([ev('fg', 0, 'x'), ev('screen_off', 3 * M)], 60 * M)
  assert.deepEqual(s, [{ end: 3 * M, pkg: 'x', start: 0 }])
})

test('session still open ends at now', () => {
  const s = buildSessions([ev('fg', 0, 'tg')], 4 * M)
  assert.deepEqual(s, [{ end: 4 * M, pkg: 'tg', start: 0 }])
})

test('very long open session is capped', () => {
  const s = buildSessions([ev('fg', 0, 'tg')], 10 * MAX_SESSION_MS)
  assert.equal(s[0].end, MAX_SESSION_MS)
})

test('activity switches inside one app merge into one session', () => {
  const s = buildSessions(
    [ev('fg', 0, 'tg'), ev('bg', 2 * M, 'tg'), ev('fg', 2 * M + 1000, 'tg'), ev('bg', 6 * M, 'tg')],
    60 * M,
  )
  assert.deepEqual(s, [{ end: 6 * M, pkg: 'tg', start: 0 }])
})

test('unsorted events are sorted first', () => {
  const s = buildSessions([ev('bg', 10 * M, 'tg'), ev('fg', 0, 'tg')], 60 * M)
  assert.deepEqual(s, [{ end: 10 * M, pkg: 'tg', start: 0 }])
})

test('minutesByApp clips to the window', () => {
  const s = [
    { end: 30 * M, pkg: 'tg', start: 0 },
    { end: 50 * M, pkg: 'x', start: 40 * M },
  ]
  assert.deepEqual(minutesByApp(s, 20 * M, 45 * M), { tg: 10, x: 5 })
})
