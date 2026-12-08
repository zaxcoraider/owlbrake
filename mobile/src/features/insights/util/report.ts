// Weekly report card: one honest summary of the last 7 days. Pure: tested in report.test.ts.
import { type Clock, type InsightTrade, localClock, revengeCost } from './insights.ts'

export type WeeklyReport = {
  from: number
  to: number
  trades: number
  closed: number
  pnl: number
  winRate: number | null
  /** Best and worst 4-hour block of the day by average profit/loss (min 3 closed trades in the block). */
  bestBlock: { label: string; avg: number; n: number } | null
  worstBlock: { label: string; avg: number; n: number } | null
  /** Extra money lost on buys made within 15 min of a loss, vs your other buys. null = not enough data. */
  revengeCostUsd: number | null
  /** Minutes in chat/social apps this week. null = no usage access. */
  scrollMinutes: number | null
}

const DAY = 86_400_000
const MIN_BLOCK = 3

export function weeklyReport(
  trades: InsightTrade[],
  opts: { now: number; scrollMinutes: number | null; clock?: Clock },
): WeeklyReport {
  const clock = opts.clock ?? localClock
  const to = opts.now
  const from = to - 7 * DAY
  const week = trades.filter((t) => {
    const at = Date.parse(t.time)
    return at >= from && at < to
  })
  const closed = week.filter((t) => t.soldMint !== null && t.pnlUsd !== null)
  const pnl = closed.reduce((s, t) => s + (t.pnlUsd ?? 0), 0)

  const blocks = [0, 4, 8, 12, 16, 20]
    .map((h) => {
      const inBlock = closed.filter((t) => {
        const entry = Date.parse(t.time) - (t.holdSeconds ?? 0) * 1000
        const hour = clock.hourOf(entry)
        return hour >= h && hour < h + 4
      })
      const avg = inBlock.reduce((s, t) => s + (t.pnlUsd ?? 0), 0) / Math.max(1, inBlock.length)
      return { avg, label: `${String(h).padStart(2, '0')}:00–${String(h + 4).padStart(2, '0')}:00`, n: inBlock.length }
    })
    .filter((b) => b.n >= MIN_BLOCK)
    .sort((a, b) => b.avg - a.avg)

  return {
    bestBlock: blocks.length >= 2 ? blocks[0] : null,
    closed: closed.length,
    from,
    pnl,
    revengeCostUsd: revengeCost(week),
    scrollMinutes: opts.scrollMinutes,
    to,
    trades: week.length,
    winRate: closed.length ? closed.filter((t) => (t.pnlUsd ?? 0) > 0).length / closed.length : null,
    worstBlock: blocks.length >= 2 ? blocks[blocks.length - 1] : null,
  }
}
