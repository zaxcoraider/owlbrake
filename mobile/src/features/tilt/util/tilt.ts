// Live tilt score (0–100). Pure: tested in tilt.test.ts.
// "Tilt" = trading on emotion. The score adds up warning signs from the last couple of hours.
// Each sign gives points (capped), and each comes with a plain-words reason for the notification.

export const TILT_ALERT = 70 // notify at or above this
export const TILT_WARM = 40

export type TiltTrade = {
  time: string
  action: 'buy' | 'sell' | 'swap' | 'convert'
  pnlUsd: number | null
}

export type TiltInput = {
  trades: TiltTrade[]
  now: number
  /** Local hour 0–23 at `now`. */
  hour: number
  /** Minutes in Telegram/X/Discord in the last 60 min. null = no usage access. */
  scrollMinutesLastHour: number | null
}

export type TiltPart = { id: string; points: number; reason: string }
export type TiltResult = { score: number; level: 'calm' | 'warming' | 'tilt'; parts: TiltPart[] }

const MIN = 60_000
const REVENGE_MS = 15 * MIN

export function tiltScore({ trades, now, hour, scrollMinutesLastHour }: TiltInput): TiltResult {
  const recent = trades
    .map((t) => ({ ...t, at: Date.parse(t.time) }))
    .filter((t) => t.at <= now && now - t.at <= 3 * 60 * MIN)
    .sort((a, b) => a.at - b.at)
  const last2h = recent.filter((t) => now - t.at <= 120 * MIN)
  const parts: TiltPart[] = []

  // 1. Losing sells in the last 2 hours.
  const losses = last2h.filter((t) => t.pnlUsd !== null && t.pnlUsd < 0)
  if (losses.length) {
    const lost = losses.reduce((s, t) => s + (t.pnlUsd ?? 0), 0)
    parts.push({
      id: 'losses',
      points: Math.min(30, losses.length * 10),
      reason: `${losses.length} losing sell${losses.length > 1 ? 's' : ''} (${fmt(lost)}) in the last 2h`,
    })
  }

  // 2. Buying again within 15 minutes of a loss.
  const buys = last2h.filter((t) => t.action === 'buy' || t.action === 'swap')
  const revenge = buys.filter((b) => losses.some((l) => l.at <= b.at && b.at - l.at <= REVENGE_MS))
  if (revenge.length) {
    parts.push({
      id: 'revenge',
      points: Math.min(30, revenge.length * 10),
      reason: `${revenge.length} buy${revenge.length > 1 ? 's' : ''} within 15 min of a loss`,
    })
  }

  // 3. A burst of buys in the last hour.
  const buysLastHour = buys.filter((b) => now - b.at <= 60 * MIN).length
  if (buysLastHour >= 5) {
    parts.push({
      id: 'burst',
      points: buysLastHour >= 10 ? 20 : 10,
      reason: `${buysLastHour} buys in the last hour`,
    })
  }

  // 4. Scrolling chat/social apps.
  if (scrollMinutesLastHour !== null && scrollMinutesLastHour >= 20) {
    parts.push({
      id: 'scroll',
      points: scrollMinutesLastHour >= 40 ? 20 : 10,
      reason: `${Math.round(scrollMinutesLastHour)} min in Telegram/X/Discord this hour`,
    })
  }

  // 5. Late night, but only if you're actually active (no points for being asleep).
  const active = last2h.length > 0 || (scrollMinutesLastHour ?? 0) >= 10
  if (hour < 5 && active) {
    parts.push({ id: 'late', points: 20, reason: `it's ${hour === 0 ? 12 : hour}am` })
  }

  const score = Math.min(
    100,
    parts.reduce((s, p) => s + p.points, 0),
  )
  return { level: score >= TILT_ALERT ? 'tilt' : score >= TILT_WARM ? 'warming' : 'calm', parts, score }
}

function fmt(x: number) {
  return `${x < 0 ? '−' : '+'}$${Math.abs(x) >= 100 ? Math.abs(x).toFixed(0) : Math.abs(x).toFixed(2)}`
}

/** Notification text, coach-not-nanny (design.md). */
export function tiltMessage(r: TiltResult): { title: string; body: string } {
  const reasons = [...r.parts].sort((a, b) => b.points - a.points).map((p) => p.reason)
  const body = reasons.slice(0, 3).join(' · ')
  const late = r.parts.some((p) => p.id === 'late')
  return {
    body: `${body}. ${late ? 'Want to call it a night?' : 'Take 30 min away from the charts?'}`,
    title: `Tilt ${r.score}/100: you're trading hot`,
  }
}

/** Should we send a notification now? Max 1 per hour, never when muted. */
export function shouldNotify(r: TiltResult, opts: { now: number; lastNotifiedAt: number | null; muted: boolean }) {
  if (opts.muted || r.score < TILT_ALERT) return false
  return opts.lastNotifiedAt === null || opts.now - opts.lastNotifiedAt >= 60 * MIN
}
