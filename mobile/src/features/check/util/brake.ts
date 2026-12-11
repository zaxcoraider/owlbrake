// "Check before you buy": puts the token's risk (CoinGecko) next to the trader's own state
// (tilt score, time of night, track record). Pure: tested in brake.test.ts.
// Coach, not nanny: it explains, it never forbids, and it never says "buy".

import { money } from '../../insights/util/insights.ts'

const BASE58_RUN = /[1-9A-HJ-NP-Za-km-z]+/g

/** First Solana address (32–44 base58 chars) in pasted text or a link (pump.fun, GeckoTerminal, DEX, wallet share). */
export function extractAddress(text: string): string | null {
  // Solana Pay QR: the address after "solana:" is the recipient; the token is in spl-token=.
  const spl = /[?&]spl-token=([1-9A-HJ-NP-Za-km-z]{32,44})(?![1-9A-HJ-NP-Za-km-z])/.exec(text)
  if (spl) return spl[1]
  for (const m of text.trim().matchAll(BASE58_RUN)) {
    if (m[0].length >= 32 && m[0].length <= 44) return m[0]
  }
  return null
}

export type BrakeInput = {
  risk: { level: 'high' | 'medium' | 'low'; flags: { id: string; level: string; text: string }[] }
  /** null = no recent tilt check */
  tilt: { score: number; reasons: string[] } | null
  /** local hour 0–23 */
  hour: number
  /** The trader's own average per trade on tokens like this one, from their insights (null = unknown). */
  record: {
    tiny: { avg: number; rest: number; n: number } | null
    lateNight: { avg: number; rest: number; n: number } | null
  }
  /** Is this token "tiny" (pool under the insights threshold)? */
  isTiny: boolean
}

export type Brake = {
  verdict: 'brake' | 'slow' | 'clear'
  title: string
  line: string
  /** Why, about YOU (the token's own flags are shown separately). */
  you: string[]
}

export function brakeVerdict(i: BrakeInput): Brake {
  let points = i.risk.level === 'high' ? 2 : i.risk.level === 'medium' ? 1 : 0
  const you: string[] = []

  if (i.tilt) {
    const why = i.tilt.reasons[0] ? `: ${i.tilt.reasons[0]}` : ''
    if (i.tilt.score >= 70) {
      points += 2
      you.push(`You're tilting (${i.tilt.score}/100)${why}`)
    } else if (i.tilt.score >= 40) {
      points += 1
      you.push(`You're warming up (${i.tilt.score}/100)${why}`)
    }
  }

  const late = i.hour < 5
  if (late) {
    points += 1
    const r = i.record.lateNight
    you.push(
      r && r.avg < r.rest
        ? `It's ${i.hour === 0 ? 12 : i.hour}am. Your late-night trades average ${money(r.avg)} vs ${money(r.rest)} in the day`
        : `It's ${i.hour === 0 ? 12 : i.hour}am`,
    )
  }

  const t = i.record.tiny
  if (i.isTiny && t && t.avg < t.rest) {
    points += 1
    you.push(`On tiny tokens like this you average ${money(t.avg)} a trade (${t.n} trades) vs ${money(t.rest)} on bigger ones`)
  }

  const honeypot = i.risk.flags.some((f) => f.id === 'honeypot')
  if (honeypot || points >= 3) {
    return {
      line: honeypot
        ? 'This token is flagged as a honeypot. You may never get your money out.'
        : 'Risky token, and you are not at your sharpest. Wait 30 minutes and look again.',
      title: 'Hit the brakes',
      verdict: 'brake',
      you,
    }
  }
  if (points >= 1) {
    return {
      line: 'Some warning signs. If you still buy, size it like money you can lose.',
      title: 'Slow down',
      verdict: 'slow',
      you,
    }
  }
  return {
    line: 'Nothing stands out. Still your call: no token is safe.',
    title: 'No red flags right now',
    verdict: 'clear',
    you,
  }
}
