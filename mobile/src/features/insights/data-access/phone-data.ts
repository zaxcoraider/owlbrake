import UsageStats from '../../../../modules/usage-stats'
import { owlStore } from '@/features/core/data-access/owlbrake-storage'
import { scrollPkgs } from '@/features/usage/data-access/apps'
import { buildSessions } from '@/features/usage/util/sessions'
import { localClock, type PhoneData } from '@/features/insights/util/insights'

// Reads chat/social app usage from Android. Runs on the phone; nothing here is sent anywhere.

const DAY = 86_400_000
const LOOKBACK_DAYS = 90

/** null = no usage access yet. */
export async function loadPhoneData(now = Date.now()): Promise<PhoneData | null> {
  if (!UsageStats.hasPermission()) return null
  const from = now - LOOKBACK_DAYS * DAY
  const SCROLL_PKGS = scrollPkgs(owlStore.getOffPkgs())

  const events = await UsageStats.getEvents(from, now, SCROLL_PKGS)
  const sessions = buildSessions(events, now)

  // Android keeps daily totals longer than raw events: use them for minutes per day.
  const daily = await UsageStats.getDailyTotals(from, now, SCROLL_PKGS)
  const scrollMinutesByDay: Record<string, number> = {}
  for (const d of daily) {
    const key = localClock.dayOf(d.dayStart + 12 * 3_600_000) // middle of the bucket's day
    scrollMinutesByDay[key] = (scrollMinutesByDay[key] ?? 0) + d.foregroundMs / 60_000
  }

  const oldestEvent = await UsageStats.getOldestEventTime(LOOKBACK_DAYS)
  return { coverageFrom: oldestEvent ?? now, scrollMinutesByDay, scrollSessions: sessions }
}
