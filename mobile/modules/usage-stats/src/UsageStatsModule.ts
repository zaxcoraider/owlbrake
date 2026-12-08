import { NativeModule, requireNativeModule } from 'expo'

import type { DailyTotal, UsageEvent } from './UsageStats.types'

declare class UsageStatsModule extends NativeModule<Record<string, never>> {
  /** True if "Usage access" is switched on for this app. */
  hasPermission(): boolean
  /** Opens Android's "Usage access" settings. */
  openSettings(): void
  /** Which of these package names are installed. */
  getInstalledPackages(candidates: string[]): string[]
  /** Foreground/background events for these apps + screen on/off, between two times (ms). */
  getEvents(fromMs: number, toMs: number, packages: string[]): Promise<UsageEvent[]>
  /** Daily foreground totals per app. */
  getDailyTotals(fromMs: number, toMs: number, packages: string[]): Promise<DailyTotal[]>
  /** Oldest raw event the phone keeps within the lookback (ms), or null. */
  getOldestEventTime(lookbackDays: number): Promise<number | null>
}

export default requireNativeModule<UsageStatsModule>('UsageStats')
