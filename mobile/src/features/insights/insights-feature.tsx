import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Button } from 'heroui-native/button'
import { Card } from 'heroui-native/card'
import { Input } from 'heroui-native/input'
import { useEffect, useState } from 'react'
import { ActivityIndicator, AppState, Text, View } from 'react-native'

import UsageStats from '../../../modules/usage-stats'
import { useInsights } from '@/features/insights/data-access/use-insights'
import { InsightCard } from '@/features/insights/ui/insight-card'
import { money } from '@/features/insights/util/insights'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { TiltCard } from '@/features/tilt/ui/tilt-card'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { ellipsify } from '@/features/wallet/util/ellipsify'

// A real, public, very active Solana trader wallet. Always labelled as a sample in the UI.
export const SAMPLE_WALLET = 'D5DZxcFQ8uH3MLxvYu14P1B4BJyAv24xZWCe1eNB5dXK'

export function InsightsFeature() {
  const { account, connect } = useMobileWallet()
  const [override, setOverride] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const wallet = override ?? account?.address ?? null
  const isSample = wallet === SAMPLE_WALLET
  const q = useInsights(wallet)
  const needsPhone = q.data ? !q.data.hasPhoneAccess : false
  const { refetch } = q

  // Coming back from Android's Usage access screen: reload if access was just granted.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active' && needsPhone && UsageStats.hasPermission()) void refetch()
    })
    return () => sub.remove()
  }, [needsPhone, refetch])

  if (!wallet) {
    return (
      <ShellUiPage centered>
        <View className="gap-2">
          <Text className="text-3xl font-bold text-foreground">When do you lose money?</Text>
          <Text className="leading-relaxed text-foreground/70">
            Owlbrake reads your Solana trades (via CoinGecko) and your phone habits (on this phone only) and shows the
            patterns behind your losses.
          </Text>
        </View>
        <WalletUiConnectButton connect={connect} size="lg">
          Connect wallet
        </WalletUiConnectButton>
        <Button variant="outline" onPress={() => setOverride(SAMPLE_WALLET)}>
          Try a sample wallet
        </Button>
        <View className="gap-2">
          <Input
            autoCapitalize="none"
            onChangeText={setTyped}
            placeholder="…or paste any wallet address"
            value={typed}
          />
          <Button isDisabled={typed.trim().length < 32} variant="ghost" onPress={() => setOverride(typed.trim())}>
            Look at this wallet
          </Button>
        </View>
      </ShellUiPage>
    )
  }

  const data = q.data
  const proven = data?.insights.filter((i) => i.status === 'ok') ?? []
  const waiting = data?.insights.filter((i) => i.status !== 'ok') ?? []

  return (
    <ShellUiPage>
      <View className="flex-row items-center justify-between gap-2">
        <View className="flex-1">
          <Text className="text-xs uppercase tracking-wide text-foreground/50">
            {isSample ? 'Sample wallet (a real public trader)' : override ? 'Looking at' : 'Your wallet'}
          </Text>
          <Text className="font-semibold text-foreground">{ellipsify(wallet, 6)}</Text>
        </View>
        {override ? (
          <Button size="sm" variant="ghost" onPress={() => setOverride(null)}>
            {account ? 'Back to mine' : 'Change'}
          </Button>
        ) : (
          <Button size="sm" variant="ghost" onPress={() => setOverride(SAMPLE_WALLET)}>
            Try sample
          </Button>
        )}
      </View>

      {account && wallet === account.address ? <TiltCard wallet={wallet} /> : null}

      {q.isLoading ? (
        <View className="items-center gap-3 py-10">
          <ActivityIndicator />
          <Text className="text-foreground/60">Reading up to 90 days of trades…</Text>
        </View>
      ) : q.error ? (
        <Card className="gap-3 p-5">
          <Text className="text-danger">{q.error.message}</Text>
          <Button onPress={() => void q.refetch()}>Try again</Button>
        </Card>
      ) : data ? (
        <>
          <Card className="gap-1 p-5">
            <Text className="text-xs uppercase tracking-wide text-foreground/50">
              Realised profit/loss · {data.windowLabel}
            </Text>
            <Text
              className="text-3xl font-bold"
              style={{ color: data.trades.summary.realisedPnlUsd < 0 ? '#E0604A' : '#3FBF9B' }}
            >
              {money(data.trades.summary.realisedPnlUsd)}
            </Text>
            <Text className="text-xs text-foreground/60">
              {data.trades.summary.trades} trades · {data.pricedSells} sells with known cost ·{' '}
              {data.trades.summary.wins} wins / {data.trades.summary.losses} losses
            </Text>
          </Card>

          {!data.hasPhoneAccess ? (
            <Card className="gap-3 p-5">
              <Text className="font-semibold text-foreground">Add your phone habits</Text>
              <Text className="text-sm leading-relaxed text-foreground/70">
                Allow Usage access to see how Telegram, X and late-night scrolling line up with your losses. This data
                never leaves your phone.
              </Text>
              <Button variant="outline" onPress={() => UsageStats.openSettings()}>
                Allow Usage access
              </Button>
            </Card>
          ) : null}

          {proven.length === 0 ? (
            <Text className="text-foreground/70">
              Not enough closed trades yet to say anything for sure. Owlbrake only shows patterns it can back with 5+
              trades on each side.
            </Text>
          ) : null}
          {proven.map((i) => (
            <InsightCard insight={i} key={i.id} />
          ))}
          {waiting.map((i) => (
            <InsightCard insight={i} key={i.id} />
          ))}

          <Text className="pb-4 text-center text-xs text-foreground/50">
            {data.trades.source} · Phone data stays on this phone
          </Text>
        </>
      ) : null}
    </ShellUiPage>
  )
}
