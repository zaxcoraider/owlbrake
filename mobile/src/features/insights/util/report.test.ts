// Run: npm test
import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { Clock, InsightTrade } from './insights.ts'
import { weeklyReport } from './report.ts'

const utc: Clock = {
  dayOf: (ms) => new Date(ms).toISOString().slice(0, 10),
  hourOf: (ms) => new Date(ms).getUTCHours(),
}
const H = 3_600_000
const NOW = Date.parse('2026-12-14T12:00:00Z')
const sell = (ms: number, pnl: number, holdMin = 30): InsightTrade => ({
  action: 'sell',
  holdSeconds: holdMin * 60,
  pnlUsd: pnl,
  soldMint: 'T',
  time: new Date(ms).toISOString(),
})

test('counts only the last 7 days', () => {
  const r = weeklyReport([sell(NOW - 2 * H, 10), sell(NOW - 8 * 24 * H, -99)], {
    clock: utc,
    now: NOW,
    scrollMinutes: null,
  })
  assert.equal(r.trades, 1)
  assert.equal(r.pnl, 10)
  assert.equal(r.winRate, 1)
})

test('best and worst 4-hour blocks need 3+ closed trades each', () => {
  const day = (d: number) => NOW - d * 24 * H
  const trades: InsightTrade[] = []
  for (let d = 1; d <= 3; d++) {
    trades.push(sell(day(d) - 12 * H + 2.5 * H, -20)) // opened ~02:00 UTC
    trades.push(sell(day(d) - 12 * H + 14.5 * H, 15)) // opened ~14:00 UTC
  }
  trades.push(sell(day(4) - 12 * H + 22.5 * H, 999)) // only 1 trade at 22:00: ignored
  const r = weeklyReport(trades, { clock: utc, now: NOW, scrollMinutes: 120 })
  assert.equal(r.bestBlock?.label, '12:00–16:00')
  assert.equal(r.worstBlock?.label, '00:00–04:00')
  assert.equal(r.worstBlock?.avg, -20)
  assert.equal(r.scrollMinutes, 120)
})

test('empty week is honest: no win rate, no blocks, no revenge cost', () => {
  const r = weeklyReport([], { clock: utc, now: NOW, scrollMinutes: null })
  assert.equal(r.winRate, null)
  assert.equal(r.bestBlock, null)
  assert.equal(r.revengeCostUsd, null)
})
