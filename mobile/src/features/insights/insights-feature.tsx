import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Button } from 'heroui-native/button'
import { Card } from 'heroui-native/card'
import { Input } from 'heroui-native/input'
import { Link } from 'expo-router'
import { useEffect, useState } from 'react'
import { AppState, Text, View } from 'react-native'

import UsageStats from '../../../modules/usage-stats'
import { SAMPLE_WALLET, useViewWallet } from '@/features/core/data-access/use-view-wallet'
import { useInsights } from '@/features/insights/data-access/use-insights'
import { InsightCard } from '@/features/insights/ui/insight-card'
import { money } from '@/features/insights/util/insights'
import { Rise } from '@/features/ui/motion'
import { OwlMark } from '@/features/ui/owl-mark'
import { openUsageAccess, RestrictedHint } from '@/features/usage/ui/usage-access'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { CoinGeckoCredit, FONT, Heading, Label, OWL, ScreenTitle, TextAction } from '@/features/ui/owl'
import { ellipsify } from '@/features/wallet/util/ellipsify'

export function InsightsFeature() {
  const { account, address } = useViewWallet()
  const { connect } = useMobileWallet()
  const [override, setOverride] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const wallet = override ?? address
  const isSample = wallet === SAMPLE_WALLET
  const isMine = !!account && wallet === account.address
  const q = useInsights(wallet, isMine)
  const needsPhone = q.data ? isMine && !q.data.hasPhoneAccess : false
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
          <Heading size={34}>When do you lose money?</Heading>
          <Text style={{ color: OWL.fog, fontSize: 16, lineHeight: 24 }}>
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
      <ScreenTitle title="Insights">
        <View className="flex-row items-center justify-between gap-2">
          <Text numberOfLines={1} style={{ color: OWL.fog, flex: 1, fontSize: 14 }}>
            {isSample ? 'Sample wallet, a real public trader' : override ? 'Looking at' : 'Your wallet'}{' '}
            <Text style={{ color: OWL.text }}>{ellipsify(wallet, 4)}</Text>
          </Text>
          {override ? (
            <TextAction onPress={() => setOverride(null)}>{account ? 'Back to mine' : 'Change'}</TextAction>
          ) : (
            <TextAction onPress={() => setOverride(SAMPLE_WALLET)}>Try sample</TextAction>
          )}
        </View>
      </ScreenTitle>

      {q.isLoading ? (
        <Rise className="items-center gap-4 py-12">
          <OwlMark size={72} />
          <Text className="text-foreground/60">Reading up to 90 days of trades…</Text>
        </Rise>
      ) : q.error ? (
        <Card className="gap-3 p-5">
          <Text className="text-danger">{q.error.message}</Text>
          <Button onPress={() => void q.refetch()}>Try again</Button>
        </Card>
      ) : data ? (
        <>
          {data.trades.summary.trades > 0 ? (
            <Rise>
              <View className="gap-1 py-2">
                <Label>Profit/loss on closed trades, {data.windowLabel}</Label>
                <Text
                  style={{
                    color: data.trades.summary.realisedPnlUsd < 0 ? OWL.ember : OWL.calm,
                    fontFamily: FONT.heading,
                    fontSize: 52,
                    lineHeight: 60,
                  }}
                >
                  {money(data.trades.summary.realisedPnlUsd)}
                </Text>
                <Text style={{ color: OWL.fog, fontSize: 14, lineHeight: 20 }}>
                  {data.trades.summary.wins} wins and {data.trades.summary.losses} losses across{' '}
                  {data.trades.summary.trades} trades
                </Text>
              </View>
            </Rise>
          ) : null}

          {data.kept ? (
            <Rise index={1}>
              <View style={{ backgroundColor: OWL.card, borderRadius: 24, gap: 6, padding: 22 }}>
                <Label>Money you&apos;d have kept</Label>
                <Text style={{ color: OWL.calm, fontFamily: FONT.heading, fontSize: 44, lineHeight: 52 }}>
                  {money(data.kept.usd)}
                </Text>
                <Text style={{ color: OWL.text, fontSize: 15, lineHeight: 22 }}>
                  {data.kept.trades} trades fit your{' '}
                  {data.kept.habits === 1 ? 'costly habit' : `${data.kept.habits} costly habits`} below. Together they
                  lost ${Math.round(data.kept.usd).toLocaleString()}. Skip them and your result would be{' '}
                  <Text style={{ color: data.kept.totalPnl + data.kept.usd < 0 ? OWL.ember : OWL.calm }}>
                    {money(data.kept.totalPnl + data.kept.usd)}
                  </Text>{' '}
                  instead of {money(data.kept.totalPnl)}.
                </Text>
              </View>
            </Rise>
          ) : null}

          {!isMine ? (
            <Text className="text-sm leading-relaxed text-foreground/60">
              Phone-habit cards are hidden here: they only make sense for your own wallet, matched with your own phone.
            </Text>
          ) : !data.hasPhoneAccess ? (
            <Card className="gap-3 p-5">
              <Text className="font-semibold text-foreground">Add your phone habits</Text>
              <Text className="text-sm leading-relaxed text-foreground/70">
                Allow Usage access to see how Telegram, X and late-night scrolling line up with your losses. This data
                never leaves your phone.
              </Text>
              <Button variant="outline" onPress={openUsageAccess}>
                Allow Usage access
              </Button>
              <RestrictedHint />
            </Card>
          ) : null}

          {data.trades.summary.trades > 0 ? (
            <Link asChild href={{ params: { wallet: wallet ?? '' }, pathname: '/insights/report' }}>
              <Button variant="outline">Weekly report card</Button>
            </Link>
          ) : null}

          {data.trades.summary.trades === 0 ? (
            <Card className="gap-3 p-5">
              <Text className="text-lg font-semibold text-foreground">No trades in the last 90 days</Text>
              <Text className="text-sm leading-relaxed text-foreground/70">
                This wallet hasn&apos;t swapped on Solana lately, so there&apos;s nothing to learn from yet. Trade as
                usual and Owlbrake will start finding patterns, or see what it finds on a real trader&apos;s wallet.
              </Text>
              <Button onPress={() => setOverride(SAMPLE_WALLET)}>See the sample wallet</Button>
            </Card>
          ) : null}
          {data.trades.summary.trades > 0 && proven.length === 0 ? (
            <Text className="text-foreground/70">
              Not enough closed trades yet to say anything for sure. Owlbrake only shows patterns it can back with 5+
              trades on each side.
            </Text>
          ) : null}
          {proven.map((i, n) => (
            <Rise index={n + 1} key={i.id}>
              <InsightCard insight={i} />
            </Rise>
          ))}
          {data.trades.summary.trades === 0
            ? null
            : waiting.map((i, n) => (
                <Rise index={proven.length + n + 1} key={i.id}>
                  <InsightCard insight={i} />
                </Rise>
              ))}

          <CoinGeckoCredit extra="phone data stays on this phone" />
        </>
      ) : null}
    </ShellUiPage>
  )
}
