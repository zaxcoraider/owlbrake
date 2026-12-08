import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Button } from 'heroui-native/button'
import { Card } from 'heroui-native/card'
import { Input } from 'heroui-native/input'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { AppState, Text, View } from 'react-native'

import UsageStats from '../../../modules/usage-stats'
import { fetchTrades, type TradesResponse } from '@/features/api/owlbrake-api'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { appLabel, TRACKED_PKGS } from '@/features/usage/data-access/apps'
import { buildSessions, minutesByApp, type Session } from '@/features/usage/util/sessions'

// Phase 1 debug screen: proves both data sources work on a real phone.
// Not the final UI. Phone data shown here never leaves the device.

const SAMPLE_WALLET = 'D5DZxcFQ8uH3MLxvYu14P1B4BJyAv24xZWCe1eNB5dXK'
const DAY = 86_400_000

type UsageState = {
  hasPermission: boolean
  installed: string[]
  oldestEventDaysAgo: number | null
  sessions: Session[]
  minutes7d: Record<string, number>
  dailyBuckets: number
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between gap-3">
      <Text className="text-foreground/70">{label}</Text>
      <Text className="font-semibold text-foreground">{value}</Text>
    </View>
  )
}

export function DebugFeature() {
  const { account } = useMobileWallet()
  const [wallet, setWallet] = useState(account?.address ?? SAMPLE_WALLET)
  const [trades, setTrades] = useState<TradesResponse | null>(null)
  const [tradesError, setTradesError] = useState<string | null>(null)
  const [loadingTrades, setLoadingTrades] = useState(false)

  const usageQuery = useQuery({
    queryFn: async (): Promise<UsageState> => {
      const hasPermission = UsageStats.hasPermission()
      const installed = UsageStats.getInstalledPackages([...TRACKED_PKGS])
      if (!hasPermission) {
        return { dailyBuckets: 0, hasPermission, installed, minutes7d: {}, oldestEventDaysAgo: null, sessions: [] }
      }
      const now = Date.now()
      const oldest = await UsageStats.getOldestEventTime(60)
      const events = await UsageStats.getEvents(now - 7 * DAY, now, [...TRACKED_PKGS])
      const daily = await UsageStats.getDailyTotals(now - 30 * DAY, now, [...TRACKED_PKGS])
      const sessions = buildSessions(events, now)
      return {
        dailyBuckets: daily.length,
        hasPermission,
        installed,
        minutes7d: minutesByApp(sessions, now - 7 * DAY, now),
        oldestEventDaysAgo: oldest === null ? null : (now - oldest) / DAY,
        sessions,
      }
    },
    queryKey: ['owlbrake', 'usage-debug'],
  })
  const usage = usageQuery.data ?? null
  const usageError = usageQuery.error ? usageQuery.error.message : null
  const { refetch: refetchUsage } = usageQuery

  // Reload when coming back from Android settings.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') void refetchUsage()
    })
    return () => sub.remove()
  }, [refetchUsage])

  async function loadTrades() {
    setLoadingTrades(true)
    setTradesError(null)
    try {
      setTrades(await fetchTrades(wallet.trim(), 30))
    } catch (e) {
      setTradesError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoadingTrades(false)
    }
  }

  const priced =
    trades?.trades
      .filter((t) => t.pnlUsd !== null)
      .slice(-8)
      .reverse() ?? []

  return (
    <ShellUiPage>
      <Card className="gap-3 p-5">
        <Card.Title className="text-xl font-bold">Phone usage</Card.Title>
        {usageError ? <Text className="text-danger">{usageError}</Text> : null}
        {!usage ? (
          <Text className="text-foreground/70">Loading…</Text>
        ) : !usage.hasPermission ? (
          <View className="gap-3">
            <Text className="text-foreground/80">
              Usage access is off. Owlbrake needs it to see how long you spend in trading apps. It stays on this phone.
            </Text>
            <Button onPress={() => UsageStats.openSettings()}>Open Usage access settings</Button>
          </View>
        ) : (
          <View className="gap-2">
            <Row
              label="Oldest event kept (go/no-go #2)"
              value={usage.oldestEventDaysAgo === null ? 'none' : `${usage.oldestEventDaysAgo.toFixed(1)} days ago`}
            />
            <Row label="Daily buckets (30 days)" value={String(usage.dailyBuckets)} />
            <Row label="Sessions (7 days)" value={String(usage.sessions.length)} />
            <Row label="Tracked apps installed" value={usage.installed.map(appLabel).join(', ') || 'none'} />
            {Object.entries(usage.minutes7d)
              .sort((a, b) => b[1] - a[1])
              .map(([pkg, min]) => (
                <Row key={pkg} label={appLabel(pkg)} value={`${Math.round(min)} min / 7 days`} />
              ))}
          </View>
        )}
        <Button variant="outline" onPress={() => void refetchUsage()}>
          Refresh
        </Button>
      </Card>

      <Card className="gap-3 p-5">
        <Card.Title className="text-xl font-bold">Trades (last 30 days)</Card.Title>
        <Input autoCapitalize="none" onChangeText={setWallet} placeholder="Wallet address" value={wallet} />
        <Button isDisabled={loadingTrades} onPress={() => void loadTrades()}>
          {loadingTrades ? 'Loading…' : 'Load trades'}
        </Button>
        {tradesError ? <Text className="text-danger">{tradesError}</Text> : null}
        {trades ? (
          <View className="gap-2">
            <Row label="Trades" value={String(trades.summary.trades)} />
            <Row
              label="Sells with known profit/loss"
              value={`${trades.summary.sellsWithPnl} of ${trades.summary.sells}`}
            />
            <Row label="Realised profit/loss" value={`$${trades.summary.realisedPnlUsd.toFixed(2)}`} />
            <Row label="Wins / losses" value={`${trades.summary.wins} / ${trades.summary.losses}`} />
            {trades.capped ? <Text className="text-warning">More trades exist than were loaded.</Text> : null}
            {priced.map((t) => (
              <Row
                key={t.txHash + t.time}
                label={`${new Date(t.time).toLocaleString()} ${trades.tokens[t.soldMint ?? '']?.symbol ?? '?'}`}
                value={`${(t.pnlUsd ?? 0) >= 0 ? '+' : ''}$${(t.pnlUsd ?? 0).toFixed(2)}`}
              />
            ))}
            <Text className="text-xs text-foreground/60">{trades.source}</Text>
          </View>
        ) : null}
      </Card>
    </ShellUiPage>
  )
}
