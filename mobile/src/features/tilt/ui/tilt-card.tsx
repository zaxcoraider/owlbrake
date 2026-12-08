import * as Notifications from 'expo-notifications'
import { Button } from 'heroui-native/button'
import { Card } from 'heroui-native/card'
import { Switch } from 'heroui-native/switch'
import { useEffect, useState } from 'react'
import { Text, View } from 'react-native'

import { owlStore, type LastTilt } from '@/features/core/data-access/owlbrake-storage'
import { runTiltCheck, setupNotifications, TILT_CHANNEL } from '@/features/tilt/data-access/tilt-check'
import { registerTiltTask } from '@/features/tilt/data-access/tilt-task'
import { tiltMessage } from '@/features/tilt/util/tilt'

const COLOR = { calm: '#3FBF9B', tilt: '#E0604A', warming: '#E8A33D' } as const
const LABEL = { calm: 'Calm', tilt: 'Tilting', warming: 'Warming up' } as const

/** A simple 0–100 meter. */
function Meter({ score, color }: { score: number; color: string }) {
  return (
    <View style={{ backgroundColor: 'rgba(156,163,175,0.2)', borderRadius: 6, height: 12, overflow: 'hidden' }}>
      <View style={{ backgroundColor: color, height: 12, width: `${Math.max(2, score)}%` }} />
    </View>
  )
}

export function TiltCard({ wallet }: { wallet: string }) {
  const [last, setLast] = useState<LastTilt | null>(() => owlStore.getLastTilt())
  const [watching, setWatching] = useState(() => owlStore.getWatchedWallet() === wallet)
  const [muted, setMuted] = useState(() => owlStore.isMuted())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function check() {
    setBusy(true)
    setError(null)
    try {
      const r = await runTiltCheck(wallet, { notify: false })
      setLast({ ...r, at: Date.now() })
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  // Score once when the card first shows.
  useEffect(() => {
    let alive = true
    runTiltCheck(wallet, { notify: false })
      .then((r) => alive && setLast({ ...r, at: Date.now() }))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [wallet])

  async function turnOnWarnings() {
    setError(null)
    const ok = await setupNotifications()
    if (!ok) {
      setError('Notifications are blocked. Allow them in Android settings to get tilt warnings.')
      return
    }
    owlStore.setWatchedWallet(wallet)
    await registerTiltTask()
    setWatching(true)
  }

  async function preview() {
    if (!(await setupNotifications())) return
    const sample = last && last.score > 0 ? last : null
    const msg = sample
      ? tiltMessage(sample)
      : { body: '3 buys within 15 min of a loss · it’s 1am. Want to call it a night?', title: 'Tilt 70/100 (preview)' }
    await Notifications.scheduleNotificationAsync({ content: msg, trigger: { channelId: TILT_CHANNEL } })
  }

  const level = last?.level ?? 'calm'
  const color = COLOR[level]

  return (
    <Card className="gap-3 p-5">
      <View className="flex-row items-end justify-between">
        <View>
          <Text className="text-xs uppercase tracking-wide text-foreground/50">Tilt right now</Text>
          <Text className="text-4xl font-bold" style={{ color }}>
            {last ? last.score : '–'}
            <Text className="text-base text-foreground/50"> /100</Text>
          </Text>
        </View>
        <Text className="text-lg font-semibold" style={{ color }}>
          {LABEL[level]}
        </Text>
      </View>
      <Meter color={color} score={last?.score ?? 0} />
      {last && last.parts.length ? (
        <View className="gap-1">
          {last.parts.map((p) => (
            <Text className="text-sm text-foreground/70" key={p.id}>
              +{p.points} · {p.reason}
            </Text>
          ))}
        </View>
      ) : (
        <Text className="text-sm text-foreground/60">No warning signs in the last 2 hours.</Text>
      )}
      {last ? (
        <Text className="text-xs text-foreground/50">Checked {new Date(last.at).toLocaleTimeString()}</Text>
      ) : null}
      {error ? <Text className="text-sm text-danger">{error}</Text> : null}

      <View className="flex-row gap-2">
        <Button className="flex-1" isDisabled={busy} size="sm" variant="outline" onPress={() => void check()}>
          {busy ? 'Checking…' : 'Check now'}
        </Button>
        <Button className="flex-1" size="sm" variant="ghost" onPress={() => void preview()}>
          Preview a warning
        </Button>
      </View>

      {watching ? (
        <View className="flex-row items-center justify-between">
          <Text className="flex-1 text-sm text-foreground/70">
            Watching in the background (every ~15 min). Max 1 warning an hour.
          </Text>
          <View className="items-center">
            <Switch
              isSelected={!muted}
              onSelectedChange={(on: boolean) => {
                owlStore.setMuted(!on)
                setMuted(!on)
              }}
            />
            <Text className="text-[10px] text-foreground/50">{muted ? 'Muted' : 'On'}</Text>
          </View>
        </View>
      ) : (
        <Button onPress={() => void turnOnWarnings()}>Warn me when I&apos;m tilting</Button>
      )}
    </Card>
  )
}
