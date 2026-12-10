import * as Notifications from 'expo-notifications'
import { Button } from 'heroui-native/button'
import { Switch } from 'heroui-native/switch'
import { useEffect, useState } from 'react'
import { Text, View } from 'react-native'

import { owlStore, type LastTilt } from '@/features/core/data-access/owlbrake-storage'
import { runTiltCheck, setupNotifications, TILT_CHANNEL } from '@/features/tilt/data-access/tilt-check'
import { registerTiltTask } from '@/features/tilt/data-access/tilt-task'
import { TiltGauge } from '@/features/tilt/ui/tilt-gauge'
import { tiltMessage } from '@/features/tilt/util/tilt'
import { FONT, OWL, TextAction, tiltColor } from '@/features/ui/owl'

const hhmm = (ms: number) => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

const LABEL = { calm: 'Calm', tilt: 'Tilting', warming: 'Warming up' } as const

/** One plain sentence under the gauge (design.md: "Calm. 12 min in trading apps this hour."). */
function sentence(t: LastTilt | null): string {
  if (!t) return 'Checking your last two hours…'
  const top = [...t.parts].sort((a, b) => b.points - a.points)[0]
  if (!top) return `${LABEL[t.level]}. No warning signs in the last 2 hours.`
  const reason = top.reason.charAt(0).toUpperCase() + top.reason.slice(1)
  return `${LABEL[t.level]}. ${reason}.`
}

/** Home's main panel: live tilt gauge, why, and the background-warning switch. */
export function TiltCard({
  wallet,
  canWatch,
  onLevel,
}: {
  wallet: string
  canWatch: boolean
  onLevel?: (level: LastTilt['level'] | null) => void
}) {
  const [last, setLast] = useState<LastTilt | null>(() => owlStore.getLastTilt())
  const [watching, setWatching] = useState(() => owlStore.getWatchedWallet() === wallet)
  const [muted, setMuted] = useState(() => owlStore.isMuted())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function check() {
    setBusy(true)
    setError(null)
    try {
      const r = await runTiltCheck(wallet, { notify: false, usePhone: canWatch })
      setLast({ ...r, at: Date.now() })
    } catch {
      setError('Could not reach Owlbrake’s server. Check your internet and try again.')
    } finally {
      setBusy(false)
    }
  }

  // Score once when the panel first shows (and when the wallet changes).
  useEffect(() => {
    let alive = true
    runTiltCheck(wallet, { notify: false, usePhone: canWatch })
      .then((r) => alive && setLast({ ...r, at: Date.now() }))
      .catch(() => alive && setError('Could not reach Owlbrake’s server. Tap Check now to try again.'))
    return () => {
      alive = false
    }
  }, [wallet, canWatch])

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
    const msg =
      last && last.score > 0
        ? tiltMessage(last)
        : {
            body: '3 buys within 15 min of a loss · it’s 1am. Want to call it a night?',
            title: 'Tilt 70/100 (preview)',
          }
    await Notifications.scheduleNotificationAsync({ content: msg, trigger: { channelId: TILT_CHANNEL } })
  }

  const score = last?.score ?? null
  const level = error ? null : (last?.level ?? null)
  useEffect(() => {
    onLevel?.(level)
  }, [level, onLevel])

  return (
    <View className="gap-4">
      <TiltGauge label={last ? LABEL[last.level] : 'tilt'} score={score} />
      <Text
        style={{
          color: last && !error ? tiltColor(last.score) : OWL.fog,
          fontFamily: FONT.headingItalic,
          fontSize: 19,
          lineHeight: 26,
          paddingHorizontal: 12,
          textAlign: 'center',
        }}
      >
        {error && last ? `Last known (${hhmm(last.at)}): ${sentence(last)}` : sentence(last)}
      </Text>
      {last && last.parts.length > 1 ? (
        <View className="gap-1">
          {last.parts.map((p) => (
            <Text key={p.id} style={{ color: OWL.fog, fontSize: 13 }}>
              +{p.points} · {p.reason}
            </Text>
          ))}
        </View>
      ) : null}
      {error ? <Text style={{ color: OWL.ember }}>{error}</Text> : null}
      <View className="flex-row items-center justify-center gap-6">
        <TextAction disabled={busy} onPress={() => void check()}>
          {busy ? 'Checking…' : 'Check now'}
        </TextAction>
        <TextAction color={OWL.fog} onPress={() => void preview()}>
          Preview a warning
        </TextAction>
      </View>
      {last ? (
        <Text style={{ color: OWL.fog, fontSize: 12, marginTop: -8, textAlign: 'center' }}>
          Last checked {hhmm(last.at)}
        </Text>
      ) : null}

      {!canWatch ? null : watching ? (
        <View
          className="flex-row items-center justify-between gap-3"
          style={{ backgroundColor: OWL.card, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 14 }}
        >
          <Text style={{ color: OWL.fog, flex: 1, fontSize: 13 }}>
            Watching in the background every ~15 min. At most 1 warning an hour.
          </Text>
          <Switch
            isSelected={!muted}
            onSelectedChange={(on: boolean) => {
              owlStore.setMuted(!on)
              setMuted(!on)
            }}
          />
        </View>
      ) : (
        <Button onPress={() => void turnOnWarnings()}>Warn me when I&apos;m tilting</Button>
      )}
    </View>
  )
}
