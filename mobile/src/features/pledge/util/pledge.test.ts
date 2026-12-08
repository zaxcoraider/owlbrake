// Run: npm test
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { checkPledge, explorerUrl, pledgeMemo, type PledgeTrade, resultMemo, streak } from './pledge.ts'

const H = 3_600_000
const START = Date.parse('2026-12-10T12:00:00Z')
const t = (ms: number, action: PledgeTrade['action'] = 'buy', pnlUsd: number | null = null): PledgeTrade => ({
  action,
  pnlUsd,
  time: new Date(ms).toISOString(),
})
const base = { days: 7, start: START, tzOffsetMin: 60 } // UTC+1

test('memo texts are short and versioned', () => {
  assert.equal(pledgeMemo({ ...base, rule: 'no-night' }), 'owlbrake:pledge:v1:no-night:7d:1796904000:tz+60')
  assert.equal(pledgeMemo({ ...base, rule: 'no-night', tzOffsetMin: -300 }).endsWith(':tz-300'), true)
  assert.equal(resultMemo({ signature: '5'.repeat(88) }, true), `owlbrake:result:v1:${'5'.repeat(16)}:kept`)
})

test('no-night: a trade at 02:30 local breaks it; 07:00 local is fine; local time uses the pledge timezone', () => {
  const ok = checkPledge({ ...base, rule: 'no-night' }, [t(START + 18 * H)], START + 2 * 24 * H) // 07:00 local next day
  assert.equal(ok.status, 'active')
  assert.equal(ok.dayNumber, 2)
  const bad = checkPledge({ ...base, rule: 'no-night' }, [t(START + 13.5 * H)], START + 2 * 24 * H) // 01:30 UTC = 02:30 local
  assert.equal(bad.status, 'broken')
  assert.equal(bad.breaks.length, 1)
})

test('trades before the pledge or after it ended do not count', () => {
  const r = checkPledge(
    { ...base, rule: 'no-night' },
    [t(START - 10 * H), t(START + 7 * 24 * H + 14 * H)],
    START + 9 * 24 * H,
  )
  assert.equal(r.status, 'kept')
  assert.equal(r.dayNumber, 7)
})

test('no-revenge: buy 10 min after a losing sell breaks it, 20 min does not', () => {
  const loss = START + 5 * H
  const bad = checkPledge(
    { ...base, rule: 'no-revenge' },
    [t(loss, 'sell', -12), t(loss + 10 * 60_000)],
    START + 24 * H,
  )
  assert.equal(bad.status, 'broken')
  const ok = checkPledge({ ...base, rule: 'no-revenge' }, [t(loss, 'sell', -12), t(loss + 20 * 60_000)], START + 24 * H)
  assert.equal(ok.status, 'active')
})

test('max-trades: 21st trade in one local day breaks it, 20 is fine', () => {
  const day = (n: number) => Array.from({ length: n }, (_, i) => t(START + 2 * H + i * 60_000))
  assert.equal(checkPledge({ ...base, rule: 'max-trades' }, day(20), START + 24 * H).status, 'active')
  const r = checkPledge({ ...base, rule: 'max-trades' }, day(21), START + 24 * H)
  assert.equal(r.status, 'broken')
  assert.equal(r.breaks[0], new Date(START + 2 * H + 20 * 60_000).toISOString())
})

test('streak counts consecutive kept results, newest first', () => {
  const p = (start: number, kept?: boolean) => ({
    result: kept === undefined ? undefined : { at: 0, kept, signature: 'x' },
    start,
  })
  assert.equal(streak([p(1, true), p(2, false), p(3, true), p(4, true), p(5)]), 2)
  assert.equal(streak([p(1, false)]), 0)
})

test('explorer links', () => {
  assert.equal(explorerUrl('abc', 'solana:mainnet'), 'https://explorer.solana.com/tx/abc')
  assert.equal(explorerUrl('abc', 'solana:devnet'), 'https://explorer.solana.com/tx/abc?cluster=devnet')
})
