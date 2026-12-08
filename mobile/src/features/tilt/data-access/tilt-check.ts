import * as Notifications from 'expo-notifications'
import { AndroidImportance } from 'expo-notifications'

import UsageStats from '../../../../modules/usage-stats'
import { fetchTrades } from '@/features/api/owlbrake-api'
import { owlStore } from '@/features/core/data-access/owlbrake-storage'
import { TRACKED_APPS } from '@/features/usage/data-access/apps'
import { buildSessions, minutesByApp } from '@/features/usage/util/sessions'
import { shouldNotify, tiltMessage, tiltScore, type TiltResult } from '@/features/tilt/util/tilt'

export const TILT_CHANNEL = 'tilt'
const SCROLL_PKGS = TRACKED_APPS.filter((a) => a.kind === 'chat' || a.kind === 'social').map((a) => a.pkg)

async function scrollMinutesLastHour(now: number): Promise<number | null> {
  if (!UsageStats.hasPermission()) return null
  const events = await UsageStats.getEvents(now - 3 * 3_600_000, now, SCROLL_PKGS)
  const per = minutesByApp(buildSessions(events, now), now - 3_600_000, now)
  return Object.values(per).reduce((s, x) => s + x, 0)
}

/** One tilt check: score the last hours, save it, notify if needed. Used by the screen and the background task. */
export async function runTiltCheck(wallet: string, opts: { notify: boolean }): Promise<TiltResult> {
  const now = Date.now()
  const [trades, scroll] = await Promise.all([fetchTrades(wallet, 1), scrollMinutesLastHour(now).catch(() => null)])
  const result = tiltScore({
    hour: new Date(now).getHours(),
    now,
    scrollMinutesLastHour: scroll,
    trades: trades.trades,
  })
  owlStore.setLastTilt({ ...result, at: now })

  if (
    opts.notify &&
    shouldNotify(result, { lastNotifiedAt: owlStore.getLastNotifiedAt(), muted: owlStore.isMuted(), now })
  ) {
    const msg = tiltMessage(result)
    await Notifications.scheduleNotificationAsync({
      content: { body: msg.body, title: msg.title },
      trigger: { channelId: TILT_CHANNEL },
    })
    owlStore.setLastNotifiedAt(now)
  }
  return result
}

export async function setupNotifications(): Promise<boolean> {
  await Notifications.setNotificationChannelAsync(TILT_CHANNEL, {
    importance: AndroidImportance.HIGH,
    name: 'Tilt warnings',
  })
  const current = await Notifications.getPermissionsAsync()
  if (current.granted) return true
  const asked = await Notifications.requestPermissionsAsync()
  return asked.granted
}
