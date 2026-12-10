// Owlbrake insights engine. Pure: no React, no network. Tested in insights.test.ts.
//
// Unit of evidence = a priced sell (a closed or partly closed position with known profit/loss).
// Its ENTRY time (sell time - hold time) is when the decision to buy was made, so habits are
// matched against the entry. Every insight compares a group against the rest, with sample sizes,
// and is hidden ("not enough data") below the minimum sample. Never invent numbers.

export const MIN_TRADES = 5
export const MIN_DAYS = 3
export const LATE_NIGHT = { from: 0, to: 4 } // 00:00–03:59 local, same as the first chart bar
export const REVENGE_WINDOW_MS = 15 * 60_000
export const QUICK_FLIP_S = 10 * 60
export const BUSY_DAY_MIN_TRADES = 10
export const SCROLL_LOOKBACK_MS = 60 * 60_000
export const HEAVY_SCROLL_MIN = 20 // minutes in chat/social apps in the hour before buying
export const SWITCH_WINDOW_MS = 2 * 60_000
export const DOOM_DAY_MIN = 120 // minutes in chat/social apps in a day
export const TINY_LIQUIDITY_USD = 50_000 // a token's pool liquidity now, from CoinGecko

export type InsightTrade = {
  time: string
  action: 'buy' | 'sell' | 'swap' | 'convert'
  soldMint: string | null
  pnlUsd: number | null
  holdSeconds: number | null
}

export type PhoneSession = { pkg: string; start: number; end: number }
export type PhoneData = {
  /** Sessions of chat/social apps (Telegram, X, Discord...). */
  scrollSessions: PhoneSession[]
  /** Minutes in chat/social apps per local day key (YYYY-MM-DD). */
  scrollMinutesByDay: Record<string, number>
  /** Oldest time we have phone data for (ms). Trades before it are ignored by phone insights. */
  coverageFrom: number
}

export type Group = { label: string; n: number; avgPnl: number; totalPnl: number; winRate: number }

export type Insight = {
  id:
    'late_night' | 'revenge' | 'busy_days' | 'quick_flips' | 'scroll_before' | 'tg_switch' | 'doom_days' | 'tiny_tokens'
  source: 'trades' | 'phone' | 'market'
  status: 'ok' | 'not_enough'
  title: string
  proof: string
  /** "trades" or "days": what n counts. */
  unit: 'trades' | 'days'
  group: Group | null
  rest: Group | null
  /** Optional extra bars, e.g. average PnL by time of day. */
  bars?: { label: string; value: number; n: number }[]
  /** worse/better = the group does worse/better than the rest; same = no real difference. */
  verdict: 'worse' | 'better' | 'same' | null
  /** Money lost vs the rest's average, for sorting the feed (bigger = more important). */
  costUsd: number
}

export type Clock = { hourOf: (ms: number) => number; dayOf: (ms: number) => string }

export const localClock: Clock = {
  dayOf: (ms) => {
    const d = new Date(ms)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  },
  hourOf: (ms) => new Date(ms).getHours(),
}

type Priced = { entry: number; exit: number; pnl: number; holdS: number; mint: string }
/** An insight plus the rule that picks its group's trades (used for "money you'd have kept"). */
type Scored = { insight: Insight; match: (s: Priced) => boolean }

function pricedSells(trades: InsightTrade[]): Priced[] {
  const out: Priced[] = []
  for (const t of trades) {
    if (t.soldMint === null || t.pnlUsd === null || t.holdSeconds === null) continue
    const exit = Date.parse(t.time)
    out.push({ entry: exit - t.holdSeconds * 1000, exit, holdS: t.holdSeconds, mint: t.soldMint, pnl: t.pnlUsd })
  }
  return out.sort((a, b) => a.entry - b.entry)
}

function group(label: string, pnls: number[]): Group {
  const totalPnl = pnls.reduce((s, x) => s + x, 0)
  return {
    avgPnl: pnls.length ? totalPnl / pnls.length : 0,
    label,
    n: pnls.length,
    totalPnl,
    winRate: pnls.length ? pnls.filter((x) => x > 0).length / pnls.length : 0,
  }
}

export function money(x: number): string {
  const abs = Math.abs(x)
  const s = abs >= 100 ? abs.toFixed(0) : abs.toFixed(2)
  return `${x < 0 ? '−' : '+'}$${s}`
}

/** Under a 10% (or 5 cent) gap we don't claim a difference. */
export function isSame(a: number, b: number): boolean {
  const gap = Math.abs(a - b)
  return gap < 0.05 || gap < 0.1 * Math.max(Math.abs(a), Math.abs(b))
}

const times = (r: number) => `${r >= 10 ? r.toFixed(0) : r.toFixed(1)}×`

/** Plain-words comparison of a group's average against the rest's. */
export function gapPhrase(a: number, b: number, per: 'trade' | 'day' = 'trade'): string {
  if (isSame(a, b)) return `it makes no real difference (${money(a)} vs ${money(b)} a ${per})`
  if (a < 0 && b < 0) {
    return a < b ? `you lose ${times(a / b)} more per ${per}` : `you lose less per ${per} (${money(a)} vs ${money(b)})`
  }
  if (a < 0 && b >= 0) return `you lose money (${money(a)} a ${per}) while the rest make ${money(b)}`
  if (a >= 0 && b < 0) return `you actually do better (${money(a)} vs ${money(b)})`
  if (b > 0 && a < b) return `you make ${times(b / Math.max(a, 0.01))} less per ${per}`
  return `you make more per ${per} (${money(a)} vs ${money(b)})`
}

function compare(
  base: Omit<Insight, 'status' | 'title' | 'proof' | 'group' | 'rest' | 'costUsd' | 'verdict'>,
  intro: string,
  g: Group,
  rest: Group,
  min: number,
  windowLabel: string,
): Insight {
  const unitWord = base.unit
  if (g.n < min || rest.n < min) {
    return {
      ...base,
      costUsd: 0,
      group: g,
      proof: `${g.n} ${unitWord} so far · need ${min}+ on each side`,
      rest,
      status: 'not_enough',
      title: `${intro}: not enough data yet`,
      verdict: null,
    }
  }
  const gap = gapPhrase(g.avgPnl, rest.avgPnl, base.unit === 'days' ? 'day' : 'trade')
  return {
    ...base,
    costUsd: isSame(g.avgPnl, rest.avgPnl) ? 0 : Math.max(0, (rest.avgPnl - g.avgPnl) * g.n),
    group: g,
    proof: `${g.n} ${unitWord} · avg ${money(g.avgPnl)} vs ${money(rest.avgPnl)} · win rate ${Math.round(g.winRate * 100)}% vs ${Math.round(rest.winRate * 100)}% · ${windowLabel}`,
    rest,
    status: 'ok',
    title: `${intro}, ${gap}`,
    verdict: isSame(g.avgPnl, rest.avgPnl) ? 'same' : g.avgPnl < rest.avgPnl ? 'worse' : 'better',
  }
}

// ---------- Trade-only insights ----------

export function lateNight(sells: Priced[], clock: Clock, w: string): Scored {
  const isLate = (ms: number) => {
    const h = clock.hourOf(ms)
    return h >= LATE_NIGHT.from && h < LATE_NIGHT.to
  }
  const late = sells.filter((s) => isLate(s.entry)).map((s) => s.pnl)
  const rest = sells.filter((s) => !isLate(s.entry)).map((s) => s.pnl)
  const buckets = [0, 4, 8, 12, 16, 20].map((from) => {
    const inB = sells.filter((s) => {
      const h = clock.hourOf(s.entry)
      return h >= from && h < from + 4
    })
    const g = group(
      '',
      inB.map((s) => s.pnl),
    )
    return { label: `${String(from).padStart(2, '0')}–${String(from + 4).padStart(2, '0')}`, n: g.n, value: g.avgPnl }
  })
  const insight = compare(
    { bars: buckets, id: 'late_night', source: 'trades', unit: 'trades' },
    'On trades you open after midnight',
    group('After midnight (00–04)', late),
    group('Rest of the day', rest),
    MIN_TRADES,
    w,
  )
  return { insight, match: (s) => isLate(s.entry) }
}

/** A buy opened within 15 minutes after a losing sell. */
export function revenge(sells: Priced[], w: string): Scored {
  const losses = sells
    .filter((s) => s.pnl < 0)
    .map((s) => s.exit)
    .sort((a, b) => a - b)
  const afterLoss = (entry: number) => losses.some((t) => t <= entry && entry - t <= REVENGE_WINDOW_MS)
  const insight = compare(
    { id: 'revenge', source: 'trades', unit: 'trades' },
    'When you buy within 15 min of a loss',
    group(
      'Revenge buys',
      sells.filter((s) => afterLoss(s.entry)).map((s) => s.pnl),
    ),
    group(
      'Other buys',
      sells.filter((s) => !afterLoss(s.entry)).map((s) => s.pnl),
    ),
    MIN_TRADES,
    w,
  )
  return { insight, match: (s) => afterLoss(s.entry) }
}

export function quickFlips(sells: Priced[], w: string): Scored {
  const insight = compare(
    { id: 'quick_flips', source: 'trades', unit: 'trades' },
    'When you sell within 10 min of buying',
    group(
      'Quick flips (<10 min)',
      sells.filter((s) => s.holdS < QUICK_FLIP_S).map((s) => s.pnl),
    ),
    group(
      'Longer holds',
      sells.filter((s) => s.holdS >= QUICK_FLIP_S).map((s) => s.pnl),
    ),
    MIN_TRADES,
    w,
  )
  return { insight, match: (s) => s.holdS < QUICK_FLIP_S }
}

/** Days with many trades vs calmer days; PnL summed per day of the sell. */
export function busyDays(trades: InsightTrade[], sells: Priced[], clock: Clock, w: string): Scored {
  const count: Record<string, number> = {}
  for (const t of trades) {
    const d = clock.dayOf(Date.parse(t.time))
    count[d] = (count[d] ?? 0) + 1
  }
  const pnlByDay: Record<string, number> = {}
  for (const s of sells) {
    const d = clock.dayOf(s.exit)
    pnlByDay[d] = (pnlByDay[d] ?? 0) + s.pnl
  }
  const sorted = Object.values(count).sort((a, b) => a - b)
  const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0
  const busyAt = Math.max(BUSY_DAY_MIN_TRADES, median * 2)
  const days = Object.keys(pnlByDay)
  const busy = days.filter((d) => (count[d] ?? 0) >= busyAt).map((d) => pnlByDay[d])
  const calm = days.filter((d) => (count[d] ?? 0) < busyAt).map((d) => pnlByDay[d])
  const insight = compare(
    { id: 'busy_days', source: 'trades', unit: 'days' },
    `On days you make ${busyAt}+ trades`,
    group(`Busy days (${busyAt}+ trades)`, busy),
    group('Calmer days', calm),
    MIN_DAYS,
    w,
  )
  return { insight, match: (s) => (count[clock.dayOf(s.exit)] ?? 0) >= busyAt }
}

// ---------- Phone insights ----------

function overlapMin(sessions: PhoneSession[], from: number, to: number): number {
  let ms = 0
  for (const s of sessions) {
    const o = Math.min(s.end, to) - Math.max(s.start, from)
    if (o > 0) ms += o
  }
  return ms / 60_000
}

export function scrollBefore(sells: Priced[], phone: PhoneData, w: string): Scored {
  const covered = sells.filter((s) => s.entry - SCROLL_LOOKBACK_MS >= phone.coverageFrom)
  const heavy = (s: Priced) =>
    overlapMin(phone.scrollSessions, s.entry - SCROLL_LOOKBACK_MS, s.entry) >= HEAVY_SCROLL_MIN
  const insight = compare(
    { id: 'scroll_before', source: 'phone', unit: 'trades' },
    `After ${HEAVY_SCROLL_MIN}+ min in Telegram/X/Discord in the hour before buying`,
    group(
      'Scrolled first',
      covered.filter(heavy).map((s) => s.pnl),
    ),
    group(
      'Calm buys',
      covered.filter((s) => !heavy(s)).map((s) => s.pnl),
    ),
    MIN_TRADES,
    w,
  )
  return { insight, match: (s) => s.entry - SCROLL_LOOKBACK_MS >= phone.coverageFrom && heavy(s) }
}

/** Bought within 2 minutes of leaving a chat/social app: likely bought straight from a call. */
export function chatSwitch(sells: Priced[], phone: PhoneData, w: string): Scored {
  const covered = sells.filter((s) => s.entry >= phone.coverageFrom)
  const switched = (s: Priced) =>
    phone.scrollSessions.some((x) => x.end <= s.entry + 30_000 && s.entry - x.end <= SWITCH_WINDOW_MS)
  const insight = compare(
    { id: 'tg_switch', source: 'phone', unit: 'trades' },
    'When you buy straight from a Telegram/X/Discord chat',
    group(
      'Straight from chat',
      covered.filter(switched).map((s) => s.pnl),
    ),
    group(
      'Other buys',
      covered.filter((s) => !switched(s)).map((s) => s.pnl),
    ),
    MIN_TRADES,
    w,
  )
  return { insight, match: (s) => s.entry >= phone.coverageFrom && switched(s) }
}

export function doomDays(sells: Priced[], phone: PhoneData, clock: Clock, w: string): Scored {
  const pnlByDay: Record<string, number> = {}
  for (const s of sells) {
    if (s.exit < phone.coverageFrom) continue
    const d = clock.dayOf(s.exit)
    pnlByDay[d] = (pnlByDay[d] ?? 0) + s.pnl
  }
  const days = Object.keys(pnlByDay)
  const isDoom = (d: string) => (phone.scrollMinutesByDay[d] ?? 0) >= DOOM_DAY_MIN
  const insight = compare(
    { id: 'doom_days', source: 'phone', unit: 'days' },
    `On days with ${DOOM_DAY_MIN / 60}h+ in Telegram/X/Discord`,
    group(
      'Heavy scroll days',
      days.filter(isDoom).map((d) => pnlByDay[d]),
    ),
    group(
      'Lighter days',
      days.filter((d) => !isDoom(d)).map((d) => pnlByDay[d]),
    ),
    MIN_DAYS,
    w,
  )
  return { insight, match: (s) => s.exit >= phone.coverageFrom && isDoom(clock.dayOf(s.exit)) }
}

// ---------- Market insight (CoinGecko token liquidity) ----------

/** Sells of tokens whose pool now holds under $50k vs the rest. Tokens we have no liquidity for are left out. */
export function tinyTokens(sells: Priced[], liquidity: Record<string, number | null>, w: string): Scored {
  const known = sells.filter((s) => typeof liquidity[s.mint] === 'number')
  const tiny = (s: Priced) => typeof liquidity[s.mint] === 'number' && liquidity[s.mint]! < TINY_LIQUIDITY_USD
  const insight = compare(
    { id: 'tiny_tokens', source: 'market', unit: 'trades' },
    `On tiny tokens (under $${TINY_LIQUIDITY_USD / 1000}k liquidity now)`,
    group(
      'Tiny tokens',
      known.filter(tiny).map((s) => s.pnl),
    ),
    group(
      'Bigger tokens',
      known.filter((s) => !tiny(s)).map((s) => s.pnl),
    ),
    MIN_TRADES,
    w,
  )
  return { insight, match: tiny }
}

// ---------- Feed ----------

/** "If you had skipped the trades behind your costly habits." Each trade counts once, even if it fits two habits. */
export type Kept = { usd: number; trades: number; habits: number; totalPnl: number }

function keptIfSkipped(sells: Priced[], scored: Scored[]): Kept | null {
  const costly = scored.filter((x) => x.insight.status === 'ok' && x.insight.verdict === 'worse')
  if (!costly.length) return null
  const skipped = sells.filter((s) => costly.some((c) => c.match(s)))
  const lost = skipped.reduce((sum, s) => sum + s.pnl, 0)
  if (lost >= 0) return null // those trades made money overall: nothing to claim
  return {
    habits: costly.length,
    totalPnl: sells.reduce((sum, s) => sum + s.pnl, 0),
    trades: skipped.length,
    usd: -lost,
  }
}

export function buildInsights(
  trades: InsightTrade[],
  phone: PhoneData | null,
  opts: { clock?: Clock; windowLabel: string; liquidity?: Record<string, number | null> },
): { insights: Insight[]; pricedSells: number; kept: Kept | null } {
  const clock = opts.clock ?? localClock
  const w = opts.windowLabel
  const sells = pricedSells(trades)
  const scored: Scored[] = [
    lateNight(sells, clock, w),
    revenge(sells, w),
    busyDays(trades, sells, clock, w),
    quickFlips(sells, w),
  ]
  if (opts.liquidity) scored.push(tinyTokens(sells, opts.liquidity, w))
  if (phone) {
    scored.push(scrollBefore(sells, phone, w), chatSwitch(sells, phone, w), doomDays(sells, phone, clock, w))
  }
  const all = scored.map((x) => x.insight)
  // Costly habits first (biggest cost first), then "does better", then "no difference", then "not enough data".
  const rank = (i: Insight) => (i.verdict === 'worse' ? 0 : i.verdict === 'better' ? 1 : i.verdict === 'same' ? 2 : 3)
  all.sort((a, b) => rank(a) - rank(b) || b.costUsd - a.costUsd)
  return { insights: all, kept: keptIfSkipped(sells, scored), pricedSells: sells.length }
}

/** Extra money lost on revenge buys vs your other buys (for the report card). 0 = no extra cost; null = not enough data. */
export function revengeCost(trades: InsightTrade[]): number | null {
  const r = revenge(pricedSells(trades), '').insight
  if (r.status !== 'ok') return null
  return r.verdict === 'worse' ? r.costUsd : 0
}
