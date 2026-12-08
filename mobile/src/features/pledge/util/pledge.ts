// Cooldown pledges: a rule the user signs on Solana (Memo), checked against their real trades.
// Pure: tested in pledge.test.ts.

export type PledgeRuleId = 'no-night' | 'no-revenge' | 'max-trades'

export type PledgeRule = {
  id: PledgeRuleId
  title: string
  detail: string
}

export const PLEDGE_DAYS = 7

/** Current time. A function so screens call it in event handlers, not while rendering. */
export const now = () => Date.now()

export const PLEDGE_RULES: readonly PledgeRule[] = [
  {
    detail: 'No buys or sells between 00:00 and 06:00 (your time).',
    id: 'no-night',
    title: 'No trading after midnight',
  },
  {
    detail: 'Wait at least 15 minutes after a losing sell before buying again.',
    id: 'no-revenge',
    title: 'No revenge buys',
  },
  { detail: 'At most 20 trades in any one day.', id: 'max-trades', title: 'Max 20 trades a day' },
]

export const MAX_TRADES_PER_DAY = 20
const REVENGE_MS = 15 * 60_000

export type Pledge = {
  rule: PledgeRuleId
  start: number // ms
  days: number
  /** Minutes east of UTC when the pledge was made, so "your time" is fixed. */
  tzOffsetMin: number
  wallet: string
  cluster: string
  signature: string
  result?: { kept: boolean; signature: string; at: number }
}

export type PledgeTrade = { time: string; action: 'buy' | 'sell' | 'swap' | 'convert'; pnlUsd: number | null }

/** The memo text written on Solana. Short, readable, versioned. */
export function pledgeMemo(p: Pick<Pledge, 'rule' | 'start' | 'days' | 'tzOffsetMin'>): string {
  const tz = p.tzOffsetMin >= 0 ? `+${p.tzOffsetMin}` : String(p.tzOffsetMin)
  return `owlbrake:pledge:v1:${p.rule}:${p.days}d:${Math.floor(p.start / 1000)}:tz${tz}`
}

export function resultMemo(p: Pick<Pledge, 'signature'>, kept: boolean): string {
  return `owlbrake:result:v1:${p.signature.slice(0, 16)}:${kept ? 'kept' : 'broken'}`
}

export function pledgeEnd(p: Pick<Pledge, 'start' | 'days'>): number {
  return p.start + p.days * 86_400_000
}

const localHour = (ms: number, tzOffsetMin: number) => new Date(ms + tzOffsetMin * 60_000).getUTCHours()
const localDay = (ms: number, tzOffsetMin: number) => new Date(ms + tzOffsetMin * 60_000).toISOString().slice(0, 10)

export type PledgeCheck = {
  status: 'active' | 'kept' | 'broken'
  /** Times (ISO) of the trades that broke the rule. */
  breaks: string[]
  dayNumber: number // 1-based, capped at days
}

/** Checks the wallet's trades inside the pledge window against its rule. */
export function checkPledge(
  p: Pick<Pledge, 'rule' | 'start' | 'days' | 'tzOffsetMin'>,
  trades: PledgeTrade[],
  now: number,
): PledgeCheck {
  const end = pledgeEnd(p)
  const inWindow = trades
    .map((t) => ({ ...t, at: Date.parse(t.time) }))
    .filter((t) => t.at >= p.start && t.at < Math.min(end, now) && t.action !== 'convert')
    .sort((a, b) => a.at - b.at)

  let breaks: number[] = []
  if (p.rule === 'no-night') {
    breaks = inWindow.filter((t) => localHour(t.at, p.tzOffsetMin) < 6).map((t) => t.at)
  } else if (p.rule === 'no-revenge') {
    const lossTimes = inWindow.filter((t) => t.pnlUsd !== null && t.pnlUsd < 0).map((t) => t.at)
    breaks = inWindow
      .filter(
        (t) => (t.action === 'buy' || t.action === 'swap') && lossTimes.some((l) => l <= t.at && t.at - l < REVENGE_MS),
      )
      .map((t) => t.at)
  } else {
    const perDay = new Map<string, number[]>()
    for (const t of inWindow) {
      const d = localDay(t.at, p.tzOffsetMin)
      perDay.set(d, [...(perDay.get(d) ?? []), t.at])
    }
    for (const ats of perDay.values()) if (ats.length > MAX_TRADES_PER_DAY) breaks.push(ats[MAX_TRADES_PER_DAY])
  }

  const dayNumber = Math.min(p.days, Math.max(1, Math.ceil((now - p.start) / 86_400_000)))
  const status = breaks.length ? 'broken' : now >= end ? 'kept' : 'active'
  return { breaks: breaks.map((ms) => new Date(ms).toISOString()), dayNumber, status }
}

/** Consecutive kept pledges, newest first, counting only finished ones with a signed result. */
export function streak(pledges: Pick<Pledge, 'start' | 'result'>[]): number {
  let n = 0
  for (const p of [...pledges].filter((x) => x.result).sort((a, b) => b.start - a.start)) {
    if (!p.result!.kept) break
    n++
  }
  return n
}

export function explorerUrl(signature: string, cluster: string): string {
  const c = cluster.replace('solana:', '')
  return `https://explorer.solana.com/tx/${signature}${c === 'mainnet' ? '' : `?cluster=${c}`}`
}
