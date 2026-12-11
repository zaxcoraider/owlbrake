import { useQuery } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Button } from 'heroui-native/button'
import { Link } from 'expo-router'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useCallback, useState } from 'react'
import { Text, View } from 'react-native'

import UsageStats from '../../../modules/usage-stats'
import { fetchTrades } from '@/features/api/owlbrake-api'
import { owlStore } from '@/features/core/data-access/owlbrake-storage'
import { useViewWallet } from '@/features/core/data-access/use-view-wallet'
import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { checkPledge, now, PLEDGE_RULES } from '@/features/pledge/util/pledge'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { TiltCard } from '@/features/tilt/ui/tilt-card'
import { PressScale, Rise, useCountUp } from '@/features/ui/motion'
import { OwlMark } from '@/features/ui/owl-mark'
import { CoinGeckoCredit, FONT, Heading, Label, money, Num, OWL } from '@/features/ui/owl'
import { scrollPkgs } from '@/features/usage/data-access/apps'
import { buildSessions, minutesByApp } from '@/features/usage/util/sessions'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { WalletIdentity } from '@/features/wallet/ui/wallet-identity'
import { ellipsify } from '@/features/wallet/util/ellipsify'

function greeting(h: number) {
  if (h < 5) return 'Still up?'
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

function Stat({
  label,
  value,
  color = OWL.text,
  divided,
}: {
  label: string
  value: string
  color?: string
  divided?: boolean
}) {
  // Roll the number part (e.g. "12m", "+$4.20") from 0 when it first arrives.
  const m = /^([^0-9]*)([0-9]+(?:\.[0-9]+)?)(.*)$/.exec(value)
  const num = m ? Number(m[2]) : 0
  const decimals = m && m[2].includes('.') ? m[2].split('.')[1].length : 0
  const rolled = useCountUp(Math.round(num * 10 ** decimals), 800) / 10 ** decimals
  if (m) value = `${m[1]}${rolled.toFixed(decimals)}${m[3]}`
  return (
    <View
      className="flex-1 items-center gap-1"
      style={divided ? { borderLeftColor: OWL.line, borderLeftWidth: 1 } : undefined}
    >
      <Num style={{ color, fontSize: 24, fontWeight: '600' }}>{value}</Num>
      <Label>{label}</Label>
    </View>
  )
}

/** Today so far: trades, closed profit/loss, minutes in chat/social apps. */
function useToday(wallet: string, usePhone: boolean) {
  return useQuery({
    queryFn: async () => {
      const t = now()
      const midnight = new Date(t)
      midnight.setHours(0, 0, 0, 0)
      const start = midnight.getTime()
      const res = await fetchTrades(wallet, 1)
      const today = res.trades.filter((x) => Date.parse(x.time) >= start)
      const pnl = today.reduce((s, x) => s + (x.pnlUsd ?? 0), 0)
      let scrollMin: number | null = null
      if (usePhone && UsageStats.hasPermission()) {
        const events = await UsageStats.getEvents(start, t, scrollPkgs(owlStore.getOffPkgs()))
        scrollMin = Object.values(minutesByApp(buildSessions(events, t), start, t)).reduce((a, b) => a + b, 0)
      }
      return { pnl, scrollMin, trades: today.length }
    },
    enabled: !!wallet,
    queryKey: ['owlbrake', 'today', wallet, usePhone],
    staleTime: 60_000,
  })
}

function PledgeSummary({ wallet }: { wallet: string }) {
  const { cluster } = useAppCluster()
  const open = owlStore
    .getPledges()
    .filter((p) => p.wallet === wallet && p.cluster === cluster.id && !p.result)
    .sort((a, b) => b.start - a.start)[0]
  const check = useQuery({
    enabled: !!open,
    queryFn: async () => checkPledge(open!, (await fetchTrades(wallet, 8)).trades, now()),
    queryKey: ['owlbrake', 'pledge-check', open?.signature],
  })
  return (
    <Link asChild href="/pledge">
      <PressScale accessibilityRole="button">
        <View
          className="flex-row items-center gap-4"
          style={{ backgroundColor: OWL.card, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 16 }}
        >
          <View
            style={{
              alignItems: 'center',
              backgroundColor: 'rgba(156,140,255,0.14)',
              borderRadius: 14,
              height: 44,
              justifyContent: 'center',
              width: 44,
            }}
          >
            <Ionicons color={OWL.violet} name="shield-checkmark" size={22} />
          </View>
          <View className="flex-1 gap-1">
            {open ? (
              <>
                <Text style={{ color: OWL.text, fontSize: 16, fontWeight: '600' }}>
                  {PLEDGE_RULES.find((r) => r.id === open.rule)?.title}
                </Text>
                <Text style={{ color: check.data?.status === 'broken' ? OWL.ember : OWL.calm, fontSize: 14 }}>
                  {check.data
                    ? check.data.status === 'broken'
                      ? 'Broken. Sign the result and start again.'
                      : check.data.status === 'kept'
                        ? 'Kept all 7 days! Sign the result.'
                        : `Day ${check.data.dayNumber} of ${open.days}: kept so far`
                    : 'Checking…'}
                </Text>
              </>
            ) : (
              <>
                <Text style={{ color: OWL.text, fontSize: 16, fontWeight: '600' }}>Make a 7-day pledge</Text>
                <Text style={{ color: OWL.fog, fontSize: 14 }}>Pick one rule and sign it on Solana</Text>
              </>
            )}
          </View>
          <Ionicons color={OWL.fog} name="chevron-forward" size={18} />
        </View>
      </PressScale>
    </Link>
  )
}

/** Entry to "Check before you buy". */
function CheckTokenCard() {
  return (
    <Link asChild href="/check">
      <PressScale accessibilityRole="button">
        <View
          className="flex-row items-center gap-4"
          style={{
            backgroundColor: OWL.card,
            borderColor: 'rgba(63,191,155,0.35)',
            borderRadius: 20,
            borderWidth: 1,
            paddingHorizontal: 18,
            paddingVertical: 16,
          }}
        >
          <View
            style={{
              alignItems: 'center',
              backgroundColor: 'rgba(63,191,155,0.14)',
              borderRadius: 14,
              height: 44,
              justifyContent: 'center',
              width: 44,
            }}
          >
            <Ionicons color={OWL.calm} name="hand-left" size={22} />
          </View>
          <View className="flex-1 gap-1">
            <Text style={{ color: OWL.text, fontSize: 16, fontWeight: '600' }}>About to buy? Check first</Text>
            <Text style={{ color: OWL.fog, fontSize: 14 }}>The token&apos;s risk next to how you&apos;re trading now</Text>
          </View>
          <Ionicons color={OWL.fog} name="chevron-forward" size={18} />
        </View>
      </PressScale>
    </Link>
  )
}

// Shown after the user disconnects their wallet in Settings (onboarding always leaves a wallet or sample mode).
function ConnectPrompt() {
  const { connect } = useMobileWallet()
  return (
    <ShellUiPage centered>
      <View className="items-center gap-3">
        <OwlMark size={110} />
        <Heading size={30}>No wallet connected</Heading>
        <Text style={{ color: OWL.fog, fontSize: 16, lineHeight: 24, textAlign: 'center' }}>
          Connect your Solana wallet to see your tilt score, today&apos;s trades and your pledge.
        </Text>
      </View>
      <WalletUiConnectButton connect={connect} size="lg">
        Connect wallet
      </WalletUiConnectButton>
      <Button variant="outline" onPress={() => owlStore.setSampleMode(true)}>
        Try the sample wallet
      </Button>
    </ShellUiPage>
  )
}

export function HomeFeature() {
  const { account, address, isSample } = useViewWallet()
  const today = useToday(address ?? '', !isSample)
  const [tone, setTone] = useState<string>(OWL.calm)
  const onLevel = useCallback(
    (l: 'calm' | 'warming' | 'tilt' | null) =>
      setTone(l === 'tilt' ? OWL.ember : l === 'warming' ? OWL.amber : OWL.calm),
    [],
  )
  if (!address) return <ConnectPrompt />
  const d = today.data

  return (
    <ShellUiPage glow={tone}>
      <Rise className="gap-1 pt-2">
        <Heading size={34}>{greeting(new Date().getHours())}</Heading>
        {isSample ? (
          <Text style={{ color: OWL.fog }}>Sample wallet (a real public trader) · {ellipsify(address, 5)}</Text>
        ) : (
          <WalletIdentity address={address} />
        )}
      </Rise>

      <Rise index={1}>
        <TiltCard canWatch={!!account && !isSample} onLevel={onLevel} wallet={address} />
      </Rise>

      <Rise index={2}>
        <CheckTokenCard />
      </Rise>

      <Rise index={2}>
        <View className="gap-3">
          <Text style={{ color: OWL.text, fontFamily: FONT.heading, fontSize: 20, paddingHorizontal: 4 }}>
            Today so far
          </Text>
          <View style={{ backgroundColor: OWL.card, borderRadius: 20, paddingVertical: 18 }}>
            {today.error ? (
              <Text style={{ color: OWL.ember, paddingHorizontal: 18 }}>
                Couldn&apos;t load today&apos;s trades. Try again in a minute.
              </Text>
            ) : (
              <View className="flex-row">
                <Stat label="Trades" value={d ? String(d.trades) : '–'} />
                <Stat
                  color={!d ? OWL.text : d.pnl < 0 ? OWL.ember : OWL.calm}
                  divided
                  label="Profit/loss"
                  value={d ? money(d.pnl) : '–'}
                />
                {isSample ? null : (
                  <Stat
                    divided
                    label="Chat apps"
                    value={!d ? '–' : d.scrollMin === null ? 'off' : `${Math.round(d.scrollMin)}m`}
                  />
                )}
              </View>
            )}
          </View>
        </View>
      </Rise>

      {account ? (
        <Rise index={3}>
          <PledgeSummary wallet={address} />
        </Rise>
      ) : null}

      <CoinGeckoCredit extra="phone data stays on this phone" />
    </ShellUiPage>
  )
}
