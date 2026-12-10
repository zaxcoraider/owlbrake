// Run: npm test
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { buildInsights, type Clock, gapPhrase, type InsightTrade, money, type PhoneData } from './insights.ts'

const utc: Clock = {
  dayOf: (ms) => new Date(ms).toISOString().slice(0, 10),
  hourOf: (ms) => new Date(ms).getUTCHours(),
}
const M = 60_000
const H = 60 * M
const DAY0 = Date.parse('2026-11-01T00:00:00Z')

/** A sell at `exitMs` of a position opened `holdMin` minutes earlier. */
const sell = (exitMs: number, pnl: number, holdMin = 30): InsightTrade => ({
  action: 'sell',
  holdSeconds: holdMin * 60,
  pnlUsd: pnl,
  soldMint: 'TOKEN',
  time: new Date(exitMs).toISOString(),
})
const buy = (ms: number): InsightTrade => ({
  action: 'buy',
  holdSeconds: null,
  pnlUsd: null,
  soldMint: null,
  time: new Date(ms).toISOString(),
})
const byId = (r: ReturnType<typeof buildInsights>, id: string) => r.insights.find((i) => i.id === id)!

test('money and gap phrases read naturally', () => {
  assert.equal(money(-14), '−$14.00')
  assert.equal(money(250), '+$250')
  assert.equal(gapPhrase(-30, -10), 'you lose 3.0× more per trade')
  assert.equal(gapPhrase(-5, 3), 'you lose money (−$5.00 a trade) while the rest make +$3.00')
  assert.equal(gapPhrase(5, -3), 'you actually do better (+$5.00 vs −$3.00)')
  assert.equal(gapPhrase(-1.04, -1.0), 'it makes no real difference (−$1.04 vs −$1.00 a trade)')
})

test('near-equal groups get verdict "same", cost 0, and sort after real findings', () => {
  const trades: InsightTrade[] = []
  for (let d = 0; d < 6; d++) {
    trades.push(sell(DAY0 + d * 24 * H + 2 * H, -10, 3)) // opened late night, quick flip
    trades.push(sell(DAY0 + d * 24 * H + 14 * H, -10.2, 3)) // opened daytime, quick flip
    trades.push(sell(DAY0 + d * 24 * H + 18 * H, -30, 60)) // opened daytime, longer hold
  }
  const r = buildInsights(trades, null, { clock: utc, windowLabel: 'test' })
  const flips = byId(r, 'quick_flips') // −10.1 vs −30: flips do better
  assert.equal(flips.verdict, 'better')
  const late = byId(r, 'late_night') // −10 vs −20.1: late does better
  assert.equal(late.verdict, 'better')
  const order = r.insights.map((i) => i.verdict)
  assert.deepEqual(
    order,
    [...order].sort(
      (x, y) => ['worse', 'better', 'same', null].indexOf(x) - ['worse', 'better', 'same', null].indexOf(y),
    ),
  )
})

test('verdict is "same" when the averages are within 10%', () => {
  const trades: InsightTrade[] = []
  for (let d = 0; d < 6; d++) {
    trades.push(sell(DAY0 + d * 24 * H + 2 * H, -10))
    trades.push(sell(DAY0 + d * 24 * H + 14 * H, -10.5))
  }
  const late = byId(buildInsights(trades, null, { clock: utc, windowLabel: 'test' }), 'late_night')
  assert.equal(late.verdict, 'same')
  assert.equal(late.costUsd, 0)
  assert.match(late.title, /no real difference/)
})

test('late night: trades opened 00–05 compared with the rest', () => {
  const trades: InsightTrade[] = []
  for (let d = 0; d < 6; d++) {
    trades.push(sell(DAY0 + d * 24 * H + 2 * H, -30)) // opened 01:30
    trades.push(sell(DAY0 + d * 24 * H + 14 * H, -10)) // opened 13:30
  }
  const r = buildInsights(trades, null, { clock: utc, windowLabel: 'test' })
  const late = byId(r, 'late_night')
  assert.equal(late.status, 'ok')
  assert.equal(late.group!.n, 6)
  assert.equal(late.rest!.n, 6)
  assert.equal(late.title, 'On trades you open after midnight, you lose 3.0× more per trade')
  assert.equal(late.costUsd, 120) // (−10 − −30) × 6
  assert.equal(late.bars!.find((b) => b.label === '00–04')!.value, -30)
})

test('below the minimum sample an insight says so instead of guessing', () => {
  const trades = [sell(DAY0 + 2 * H, -30), sell(DAY0 + 14 * H, -10)]
  const late = byId(buildInsights(trades, null, { clock: utc, windowLabel: 'test' }), 'late_night')
  assert.equal(late.status, 'not_enough')
  assert.match(late.proof, /need 5\+/)
})

test('revenge buys: entries within 15 min after a losing sell', () => {
  const trades: InsightTrade[] = []
  for (let i = 0; i < 5; i++) {
    const t = DAY0 + i * 24 * H + 12 * H
    trades.push(sell(t, -20, 60)) // a loss closes at t
    trades.push(sell(t + 5 * M + 30 * M, -40, 30)) // opened 5 min after the loss
    trades.push(sell(t + 6 * H, 10, 30)) // calm trade much later
  }
  const r = byId(buildInsights(trades, null, { clock: utc, windowLabel: 'test' }), 'revenge')
  assert.equal(r.status, 'ok')
  assert.equal(r.group!.n, 5)
  assert.equal(r.group!.avgPnl, -40)
})

test('quick flips vs longer holds', () => {
  const trades: InsightTrade[] = []
  for (let i = 0; i < 5; i++) {
    trades.push(sell(DAY0 + i * H, -8, 3))
    trades.push(sell(DAY0 + i * H + 30 * M, 4, 120))
  }
  const q = byId(buildInsights(trades, null, { clock: utc, windowLabel: 'test' }), 'quick_flips')
  assert.equal(q.status, 'ok')
  assert.equal(q.group!.n, 5)
  assert.equal(q.group!.winRate, 0)
  assert.equal(q.rest!.winRate, 1)
})

test('busy days use per-day PnL and count days, not trades', () => {
  const trades: InsightTrade[] = []
  for (let d = 0; d < 3; d++) {
    const day = DAY0 + d * 24 * H + 10 * H
    for (let i = 0; i < 12; i++) trades.push(buy(day + i * M))
    trades.push(sell(day + H, -50))
  }
  for (let d = 3; d < 8; d++) trades.push(sell(DAY0 + d * 24 * H + 10 * H, 5)) // calm days are the usual
  const b = byId(buildInsights(trades, null, { clock: utc, windowLabel: 'test' }), 'busy_days')
  assert.equal(b.unit, 'days')
  assert.equal(b.status, 'ok')
  assert.equal(b.group!.n, 3)
  assert.equal(b.group!.avgPnl, -50)
  assert.equal(b.title, 'On days you make 10+ trades, you lose money (−$50.00 a day) while the rest make +$5.00')
})

test('phone insights: scrolling before a buy, and buying straight from chat', () => {
  const trades: InsightTrade[] = []
  const sessions: PhoneData['scrollSessions'] = []
  for (let i = 0; i < 5; i++) {
    const entryA = DAY0 + i * 24 * H + 12 * H
    sessions.push({ end: entryA - M, pkg: 'org.telegram.messenger', start: entryA - 40 * M }) // 39 min, ends 1 min before
    trades.push(sell(entryA + 30 * M, -25))
    const entryB = DAY0 + i * 24 * H + 18 * H
    trades.push(sell(entryB + 30 * M, 6))
  }
  const phone: PhoneData = { coverageFrom: DAY0 - 24 * H, scrollMinutesByDay: {}, scrollSessions: sessions }
  const r = buildInsights(trades, phone, { clock: utc, windowLabel: 'test' })
  const scroll = byId(r, 'scroll_before')
  assert.equal(scroll.status, 'ok')
  assert.equal(scroll.group!.avgPnl, -25)
  const sw = byId(r, 'tg_switch')
  assert.equal(sw.group!.n, 5)
  assert.equal(sw.rest!.avgPnl, 6)
})

test('phone insights ignore trades from before phone data starts', () => {
  const trades = [sell(DAY0 + 12 * H, -25)]
  const phone: PhoneData = { coverageFrom: DAY0 + 30 * 24 * H, scrollMinutesByDay: {}, scrollSessions: [] }
  const s = byId(buildInsights(trades, phone, { clock: utc, windowLabel: 'test' }), 'scroll_before')
  assert.equal(s.group!.n + s.rest!.n, 0)
})

test('feed: proven insights first, biggest cost first; no phone = no phone cards', () => {
  const trades: InsightTrade[] = []
  for (let d = 0; d < 6; d++) {
    trades.push(sell(DAY0 + d * 24 * H + 2 * H, -30, 3))
    trades.push(sell(DAY0 + d * 24 * H + 14 * H, -10, 60))
  }
  const r = buildInsights(trades, null, { clock: utc, windowLabel: 'test' })
  assert.equal(r.pricedSells, 12)
  assert.ok(r.insights.every((i) => i.source === 'trades'))
  const ok = r.insights.filter((i) => i.status === 'ok')
  for (let i = 1; i < ok.length; i++) assert.ok(ok[i - 1].costUsd >= ok[i].costUsd)
  assert.equal(r.insights[r.insights.length - 1].status, 'not_enough')
})

test('tiny tokens: compares sells by CoinGecko liquidity, leaves unknown tokens out', () => {
  const trades: InsightTrade[] = []
  for (let i = 0; i < 6; i++) {
    trades.push({ ...sell(DAY0 + i * 24 * H + 14 * H, -20), soldMint: 'TINY' })
    trades.push({ ...sell(DAY0 + i * 24 * H + 15 * H, 5), soldMint: 'BIG' })
    trades.push({ ...sell(DAY0 + i * 24 * H + 16 * H, -999), soldMint: 'UNKNOWN' })
  }
  const r = buildInsights(trades, null, {
    clock: utc,
    liquidity: { BIG: 2_000_000, TINY: 12_000, UNKNOWN: null },
    windowLabel: 'test',
  })
  const tiny = byId(r, 'tiny_tokens')
  assert.equal(tiny.status, 'ok')
  assert.equal(tiny.verdict, 'worse')
  assert.equal(tiny.group!.n, 6)
  assert.equal(tiny.rest!.n, 6) // UNKNOWN is in neither group
  assert.equal(tiny.source, 'market')
  // No liquidity given: the card is not built at all.
  assert.equal(
    buildInsights(trades, null, { clock: utc, windowLabel: 'test' }).insights.some((i) => i.id === 'tiny_tokens'),
    false,
  )
})

test('money kept: sums the trades behind costly habits once each, never invents a gain', () => {
  const trades: InsightTrade[] = []
  for (let d = 0; d < 6; d++) {
    trades.push(sell(DAY0 + d * 24 * H + 2 * H, -40, 60)) // opened late night: costly habit
    trades.push(sell(DAY0 + d * 24 * H + 14 * H, 10, 60)) // daytime: fine
  }
  const r = buildInsights(trades, null, { clock: utc, windowLabel: 'test' })
  assert.ok(r.kept)
  assert.equal(r.kept.trades, 6)
  assert.equal(r.kept.usd, 240)
  assert.equal(r.kept.totalPnl, -180)

  // Nothing costly: nothing to claim.
  const fine: InsightTrade[] = []
  for (let d = 0; d < 6; d++) {
    fine.push(sell(DAY0 + d * 24 * H + 2 * H, 10, 60))
    fine.push(sell(DAY0 + d * 24 * H + 14 * H, 10, 60))
  }
  assert.equal(buildInsights(fine, null, { clock: utc, windowLabel: 'test' }).kept, null)
})
