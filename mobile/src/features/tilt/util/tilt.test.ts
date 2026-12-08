// Run: npm test
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { shouldNotify, tiltMessage, tiltScore, type TiltTrade } from './tilt.ts'

const M = 60_000
const NOW = Date.parse('2026-12-10T01:40:00Z')
const at = (minAgo: number, action: TiltTrade['action'], pnlUsd: number | null = null): TiltTrade => ({
  action,
  pnlUsd,
  time: new Date(NOW - minAgo * M).toISOString(),
})

test('calm: no recent trades, daytime', () => {
  const r = tiltScore({ hour: 14, now: NOW, scrollMinutesLastHour: 5, trades: [] })
  assert.equal(r.score, 0)
  assert.equal(r.level, 'calm')
})

test('asleep at 2am scores 0 (late night needs activity)', () => {
  const r = tiltScore({ hour: 2, now: NOW, scrollMinutesLastHour: 0, trades: [at(600, 'sell', -50)] })
  assert.equal(r.score, 0)
})

test('loss then 3 quick buys at 1am is tilt', () => {
  const trades = [at(12, 'sell', -40), at(10, 'buy'), at(8, 'buy'), at(5, 'buy')]
  const r = tiltScore({ hour: 1, now: NOW, scrollMinutesLastHour: 25, trades })
  // losses 10 + revenge 30 + scroll 10 + late 20 = 70
  assert.equal(r.score, 70)
  assert.equal(r.level, 'tilt')
  const msg = tiltMessage(r)
  assert.match(msg.title, /Tilt 70\/100/)
  assert.match(msg.body, /3 buys within 15 min of a loss/)
  assert.match(msg.body, /call it a night/)
})

test('score is capped at 100 and old trades (3h+) are ignored', () => {
  const trades = [
    at(200, 'sell', -500),
    ...[50, 40, 30].map((m) => at(m, 'sell', -10)),
    ...Array.from({ length: 12 }, (_, i) => at(29 - i, 'buy')),
  ]
  const r = tiltScore({ hour: 2, now: NOW, scrollMinutesLastHour: 60, trades })
  assert.equal(r.score, 100)
  assert.ok(!r.parts.some((p) => p.reason.includes('500')))
})

test('notifications: only at 70+, max once an hour, never when muted', () => {
  const hot = tiltScore({
    hour: 1,
    now: NOW,
    scrollMinutesLastHour: 25,
    trades: [at(12, 'sell', -40), at(10, 'buy'), at(8, 'buy'), at(5, 'buy')],
  })
  assert.equal(shouldNotify(hot, { lastNotifiedAt: null, muted: false, now: NOW }), true)
  assert.equal(shouldNotify(hot, { lastNotifiedAt: NOW - 30 * M, muted: false, now: NOW }), false)
  assert.equal(shouldNotify(hot, { lastNotifiedAt: NOW - 61 * M, muted: false, now: NOW }), true)
  assert.equal(shouldNotify(hot, { lastNotifiedAt: null, muted: true, now: NOW }), false)
  const calm = tiltScore({ hour: 14, now: NOW, scrollMinutesLastHour: 0, trades: [] })
  assert.equal(shouldNotify(calm, { lastNotifiedAt: null, muted: false, now: NOW }), false)
})
