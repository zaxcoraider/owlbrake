import { useQuery } from '@tanstack/react-query'
import { Link } from 'expo-router'
import { Card } from 'heroui-native/card'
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
import { CoinGeckoCredit, Heading, Label, money, Num, OWL } from '@/features/ui/owl'
import { scrollPkgs } from '@/features/usage/data-access/apps'
import { buildSessions, minutesByApp } from '@/features/usage/util/sessions'
import { WalletIdentity } from '@/features/wallet/ui/wallet-identity'
import { ellipsify } from '@/features/wallet/util/ellipsify'

function greeting(h: number) {
  if (h < 5) return 'Still up?'
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

function Stat({ label, value, color = OWL.text }: { label: string; value: string; color?: string }) {
  // Roll the number part (e.g. "12m", "+$4.20") from 0 when it first arrives.
  const m = /^([^0-9]*)([0-9]+(?:\.[0-9]+)?)(.*)$/.exec(value)
  const num = m ? Number(m[2]) : 0
  const decimals = m && m[2].includes('.') ? m[2].split('.')[1].length : 0
  const rolled = useCountUp(Math.round(num * 10 ** decimals), 800) / 10 ** decimals
  if (m) value = `${m[1]}${rolled.toFixed(decimals)}${m[3]}`
  return (
    <View className="flex-1 gap-1">
      <Label>{label}</Label>
      <Num style={{ color, fontSize: 22, fontWeight: '700' }}>{value}</Num>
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
        <Card className="gap-2 p-5" style={{ borderLeftColor: OWL.violet, borderLeftWidth: 4 }}>
          <Label color={OWL.violet}>Your pledge</Label>
          {open ? (
            <>
              <Text style={{ color: OWL.text, fontSize: 17, fontWeight: '600' }}>
                {PLEDGE_RULES.find((r) => r.id === open.rule)?.title}
              </Text>
              <Text style={{ color: check.data?.status === 'broken' ? OWL.ember : OWL.calm }}>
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
            <Text style={{ color: OWL.text }}>No pledge yet. Pick one rule for 7 days and sign it on Solana →</Text>
          )}
        </Card>
      </PressScale>
    </Link>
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
  if (!address) return null // onboarding guarantees a wallet or sample mode
  const d = today.data

  return (
    <ShellUiPage glow={tone}>
      <Rise className="gap-1 pt-2">
        <Heading>{greeting(new Date().getHours())}</Heading>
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
        <Card className="gap-3 p-5">
          <Label>Today so far</Label>
          {today.error ? (
            <Text style={{ color: OWL.ember }}>Couldn&apos;t load today&apos;s trades. Try again in a minute.</Text>
          ) : (
            <View className="flex-row gap-3">
              <Stat label="Trades" value={d ? String(d.trades) : '–'} />
              <Stat
                color={!d ? OWL.text : d.pnl < 0 ? OWL.ember : OWL.calm}
                label="Profit/loss"
                value={d ? money(d.pnl) : '–'}
              />
              {isSample ? null : (
                <Stat
                  label="Chat apps"
                  value={!d ? '–' : d.scrollMin === null ? 'off' : `${Math.round(d.scrollMin)}m`}
                />
              )}
            </View>
          )}
        </Card>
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
