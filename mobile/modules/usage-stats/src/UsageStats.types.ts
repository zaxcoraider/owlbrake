export type UsageEventType = 'fg' | 'bg' | 'screen_on' | 'screen_off'

/** One raw event from Android. pkg is '' for screen events. time is ms since epoch. */
export type UsageEvent = {
  pkg: string
  type: UsageEventType
  time: number
}

/** Android's daily bucket for one app. Times in ms since epoch. */
export type DailyTotal = {
  pkg: string
  dayStart: number
  dayEnd: number
  foregroundMs: number
  lastUsed: number
}
