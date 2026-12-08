// Turns Android's raw usage events into sessions. Pure: tested in sessions.test.ts.

export type RawUsageEvent = {
  pkg: string
  type: 'fg' | 'bg' | 'screen_on' | 'screen_off'
  time: number
}

export type Session = {
  pkg: string
  start: number
  end: number
}

/** A session still open after this long with no closing event is cut here. */
export const MAX_SESSION_MS = 2 * 60 * 60 * 1000

/**
 * One app is in the foreground at a time. A session ends when its app goes to the background,
 * another app comes to the foreground, or the screen turns off. Open sessions end at `now`.
 */
export function buildSessions(events: RawUsageEvent[], now: number): Session[] {
  const sorted = [...events].sort((a, b) => a.time - b.time)
  const out: Session[] = []
  let open: { pkg: string; start: number } | null = null

  const close = (end: number) => {
    if (!open) return
    const capped = Math.min(end, open.start + MAX_SESSION_MS)
    if (capped > open.start) out.push({ end: capped, pkg: open.pkg, start: open.start })
    open = null
  }

  for (const e of sorted) {
    if (e.type === 'fg') {
      if (open && open.pkg === e.pkg) continue // same app, new activity
      close(e.time)
      open = { pkg: e.pkg, start: e.time }
    } else if (e.type === 'bg') {
      if (open && open.pkg === e.pkg) close(e.time)
    } else if (e.type === 'screen_off') {
      close(e.time)
    }
  }
  close(now)

  // Merge back-to-back sessions of the same app (activity switches inside one app).
  const merged: Session[] = []
  for (const s of out) {
    const last = merged[merged.length - 1]
    if (last && last.pkg === s.pkg && s.start - last.end < 5_000) last.end = s.end
    else merged.push({ ...s })
  }
  return merged
}

/** Total foreground ms per app inside [from, to). Sessions are clipped to the window. */
export function minutesByApp(sessions: Session[], from: number, to: number): Record<string, number> {
  const out: Record<string, number> = {}
  for (const s of sessions) {
    const ms = Math.min(s.end, to) - Math.max(s.start, from)
    if (ms > 0) out[s.pkg] = (out[s.pkg] ?? 0) + ms / 60_000
  }
  return out
}
