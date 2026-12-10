import { useQuery } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Button } from 'heroui-native/button'
import { Card } from 'heroui-native/card'
import { useCallback, useRef, useState } from 'react'
import { Linking, Pressable, Text, View } from 'react-native'
import Animated, { FadeIn, ReduceMotion, ZoomIn } from 'react-native-reanimated'
import Svg, { Path } from 'react-native-svg'

import { fetchTrades } from '@/features/api/owlbrake-api'
import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { owlStore } from '@/features/core/data-access/owlbrake-storage'
import {
  checkPledge,
  explorerUrl,
  now,
  type Pledge,
  PLEDGE_DAYS,
  PLEDGE_RULES,
  pledgeEnd,
  pledgeMemo,
  type PledgeRuleId,
  resultMemo,
  streak,
} from '@/features/pledge/util/pledge'
import { TestSolCard } from '@/features/pledge/ui/test-sol-card'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { Toast } from '@/features/ui/toast'
import { PressScale, Rise, Sparks } from '@/features/ui/motion'
import { CoinGeckoCredit, FONT, Heading, Label, OWL, TextAction } from '@/features/ui/owl'
import { WalletIdentity } from '@/features/wallet/ui/wallet-identity'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { executeSponsoredMemo, SponsorUnavailableError } from '@/features/wallet/util/execute-sponsored-memo'
import { executeWalletSignAndSendTransaction } from '@/features/wallet/util/execute-wallet-sign-and-send-transaction'
import { friendlyWalletError } from '@/features/wallet/util/friendly-wallet-error'

const ruleOf = (id: PledgeRuleId) => PLEDGE_RULES.find((r) => r.id === id)!

/** One dot per pledge day: filled = kept, ember = the day it broke, hollow = still to come. */
function DayDots({ total, done, brokeOn }: { total: number; done: number; brokeOn: number | null }) {
  return (
    <View className="flex-row gap-2" accessibilityLabel={`Day ${done} of ${total}`}>
      {Array.from({ length: total }, (_, i) => {
        const day = i + 1
        const broken = brokeOn !== null && day === brokeOn
        const filled = !broken && day <= done && (brokeOn === null || day < brokeOn)
        return (
          <Animated.View
            entering={FadeIn.duration(260)
              .delay(120 + i * 70)
              .reduceMotion(ReduceMotion.System)}
            key={day}
            style={{
              backgroundColor: broken ? OWL.ember : filled ? OWL.calm : 'transparent',
              borderColor: broken ? OWL.ember : filled ? OWL.calm : OWL.line,
              borderRadius: 999,
              borderWidth: 2,
              flex: 1,
              height: 10,
            }}
          />
        )
      })}
    </View>
  )
}

/** Shown once right after signing: a check pops in with a soft spring. */
function SignedBurst({ text }: { text: string }) {
  return (
    <Animated.View
      entering={ZoomIn.springify().damping(14).reduceMotion(ReduceMotion.System)}
      style={{
        alignItems: 'center',
        backgroundColor: 'rgba(63,191,155,0.10)',
        borderColor: 'rgba(63,191,155,0.35)',
        borderRadius: 16,
        borderWidth: 1,
        flexDirection: 'row',
        gap: 12,
        padding: 14,
      }}
    >
      <View
        style={{
          alignItems: 'center',
          backgroundColor: OWL.calm,
          borderRadius: 999,
          height: 32,
          justifyContent: 'center',
          width: 32,
        }}
      >
        <Svg height={18} viewBox="0 0 24 24" width={18}>
          <Path
            d="M5 12.5 L10 17 L19 7.5"
            fill="none"
            stroke={OWL.bg}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={3}
          />
        </Svg>
      </View>
      <Text style={{ color: OWL.text, flex: 1, fontSize: 15, lineHeight: 21 }}>{text}</Text>
      <Sparks colors={[OWL.calm, OWL.amber, OWL.violet, OWL.text]} />
    </Animated.View>
  )
}

function ExplorerLink({ signature, cluster, label }: { signature: string; cluster: string; label: string }) {
  return (
    <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(explorerUrl(signature, cluster))}>
      <Text style={{ color: OWL.violet, fontSize: 14, fontWeight: '600' }}>{label} ↗</Text>
    </Pressable>
  )
}

export function PledgeFeature() {
  const wallet = useMobileWallet()
  const { client, cluster } = useAppCluster()
  const { account, connect } = wallet
  const [pledges, setPledges] = useState<Pledge[]>(() => owlStore.getPledges())
  const [rule, setRule] = useState<PledgeRuleId>('no-night')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [justSigned, setJustSigned] = useState<string | null>(null)
  const sponsoredRef = useRef(false)
  const [needSol, setNeedSol] = useState(false)
  const [previewAt] = useState(now) // start time shown in the memo preview
  const [confirmEnd, setConfirmEnd] = useState(false)
  const hideError = useCallback(() => setError(null), [])

  // Per network: a devnet test pledge must never block a real mainnet one.
  const mine = account
    ? pledges.filter((p) => p.wallet === account.address && p.cluster === cluster.id).sort((a, b) => b.start - a.start)
    : []
  const open = mine.find((p) => !p.result) ?? null

  const check = useQuery({
    enabled: !!open,
    queryFn: async () => {
      const days = Math.min(30, Math.ceil((now() - open!.start) / 86_400_000) + 1)
      const t = await fetchTrades(open!.wallet, days)
      return checkPledge(open!, t.trades, now())
    },
    queryKey: ['owlbrake', 'pledge-check', open?.signature],
  })

  async function send(text: string) {
    if (!account) throw new Error('Connect a wallet first.')
    // Devnet: Owlbrake pays the fee, so a wallet with 0 SOL (like a judge's Fake Wallet) can pledge.
    if (cluster.id === 'solana:devnet') {
      try {
        const signature = await executeSponsoredMemo({
          client,
          memo: text,
          signTransactions: (tx) => wallet.signTransactions(tx),
          wallet: account.address,
        })
        sponsoredRef.current = true
        return signature
      } catch (e) {
        if (!(e instanceof SponsorUnavailableError)) throw e
        // Sponsor offline or empty: fall through, the user pays the tiny fee themselves.
      }
    }
    sponsoredRef.current = false
    return executeWalletSignAndSendTransaction({
      account,
      client,
      getTransactionSigner: wallet.getTransactionSigner,
      text,
    })
  }

  async function signPledge() {
    if (!account) return
    setSending(true)
    setError(null)
    setJustSigned(null)
    try {
      const start = now()
      const base = { days: PLEDGE_DAYS, rule, start, tzOffsetMin: -new Date(start).getTimezoneOffset() }
      const signature = await send(pledgeMemo(base))
      const p: Pledge = { ...base, cluster: cluster.id, signature, wallet: account.address }
      owlStore.savePledge(p)
      setPledges(owlStore.getPledges())
      setJustSigned(
        `Signed. Your promise is on Solana now. Day 1 starts today.${sponsoredRef.current ? ' (Fee paid by Owlbrake.)' : ''}`,
      )
    } catch (e) {
      console.warn(
        '[owlbrake] pledge failed:',
        e instanceof Error
          ? `${e.name}: ${e.message} | cause: ${String((e as Error & { cause?: unknown }).cause)}`
          : String(e),
      )
      setError(friendlyWalletError(e))
      setNeedSol(/SOL/.test(friendlyWalletError(e)))
    } finally {
      setSending(false)
    }
  }

  async function signResult(kept: boolean, early = false) {
    if (!open) return
    setSending(true)
    setError(null)
    setConfirmEnd(false)
    try {
      const signature = await send(resultMemo(open, kept))
      owlStore.savePledge({ ...open, result: { at: now(), kept, signature } })
      setPledges(owlStore.getPledges())
      setJustSigned(
        kept
          ? 'Kept, and written on Solana. Streak +1.'
          : early
            ? 'Ended early and written on Solana as broken. Pick a rule and go again.'
            : 'Closed and written on Solana. Pick a rule and go again.',
      )
    } catch (e) {
      console.warn(
        '[owlbrake] pledge failed:',
        e instanceof Error
          ? `${e.name}: ${e.message} | cause: ${String((e as Error & { cause?: unknown }).cause)}`
          : String(e),
      )
      setError(friendlyWalletError(e))
      setNeedSol(/SOL/.test(friendlyWalletError(e)))
    } finally {
      setSending(false)
    }
  }

  if (!account) {
    return (
      <ShellUiPage centered>
        <View className="gap-3">
          <Label color={OWL.violet}>Pledge</Label>
          <Heading>Make a promise you can&apos;t fudge</Heading>
          <Text style={{ color: OWL.fog, fontSize: 15, lineHeight: 22 }}>
            Pick one rule for 7 days and sign it with your wallet. It&apos;s written on Solana, and Owlbrake checks it
            against your real trades. No one can edit it later, not even you.
          </Text>
        </View>
        <WalletUiConnectButton connect={connect} size="lg">
          Connect wallet
        </WalletUiConnectButton>
      </ShellUiPage>
    )
  }

  const c = check.data
  const isMainnet = cluster.id === 'solana:mainnet'
  const kept = streak(mine)
  const statusColor = c?.status === 'broken' ? OWL.ember : OWL.calm
  const brokeOn =
    open && c?.status === 'broken'
      ? Math.min(open.days, Math.max(1, Math.ceil((Date.parse(c.breaks[0]) - open.start) / 86_400_000)))
      : null

  return (
    <View style={{ flex: 1 }}>
      <ShellUiPage glow={OWL.violet}>
        <Rise className="gap-1 pt-2">
          <Heading size={34}>{open ? 'Your promise' : 'Pick one rule'}</Heading>
          <Text style={{ color: OWL.fog }}>
            {open
              ? 'Signed on Solana. Checked against your real trades.'
              : 'For 7 days. Signed on Solana, checked by your trades.'}
          </Text>
          <WalletIdentity address={account.address} prefix="Signing as " />
        </Rise>

        {justSigned ? <SignedBurst text={justSigned} /> : null}

        <Rise index={1}>
          <View
            className="flex-row items-center gap-4"
            style={{ backgroundColor: OWL.card, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 14 }}
          >
            <Text style={{ color: kept ? OWL.calm : OWL.fog, fontFamily: FONT.heading, fontSize: 40, lineHeight: 46 }}>
              {kept}
            </Text>
            <View className="flex-1 gap-0.5">
              <Text style={{ color: OWL.text, fontSize: 16, fontWeight: '600' }}>
                {kept === 0 ? 'No streak yet' : kept === 1 ? 'Pledge kept in a row' : 'Pledges kept in a row'}
              </Text>
              <Text style={{ color: OWL.fog, fontSize: 13 }}>
                {kept ? 'Keep it going.' : 'Your first one starts the streak.'}
              </Text>
            </View>
          </View>
        </Rise>

        {open ? (
          <Rise index={2}>
            <Card className="gap-4 p-5" style={{ borderRadius: 24 }}>
              <View className="gap-1">
                <Label color={OWL.violet}>Active pledge</Label>
                <Heading size={22}>{ruleOf(open.rule).title}</Heading>
                <Text style={{ color: OWL.fog, fontSize: 14 }}>{ruleOf(open.rule).detail}</Text>
              </View>
              {check.isLoading ? (
                <Text style={{ color: OWL.fog }}>Checking your trades…</Text>
              ) : check.error ? (
                <Text style={{ color: OWL.ember }}>{check.error.message}</Text>
              ) : c ? (
                <View className="gap-3">
                  <DayDots brokeOn={brokeOn} done={c.status === 'kept' ? open.days : c.dayNumber} total={open.days} />
                  <Text style={{ color: statusColor, fontSize: 17, fontWeight: '600' }}>
                    {c.status === 'broken'
                      ? `Broken on ${new Date(c.breaks[0]).toLocaleString()}`
                      : c.status === 'kept'
                        ? 'Kept for all 7 days!'
                        : `Day ${c.dayNumber} of ${open.days}: kept so far`}
                  </Text>
                  {c.breaks.length > 1 ? (
                    <Text style={{ color: OWL.fog, fontSize: 14 }}>{c.breaks.length} trades broke the rule.</Text>
                  ) : null}
                  <Text style={{ color: OWL.fog, fontSize: 12 }}>
                    Ends {new Date(pledgeEnd(open)).toLocaleString()}
                  </Text>
                </View>
              ) : null}
              {c && c.status !== 'active' && (cluster.id !== 'solana:devnet' || needSol) ? (
                <TestSolCard address={account.address} />
              ) : null}
              {c && c.status !== 'active' ? (
                <Button isDisabled={sending} onPress={() => void signResult(c.status === 'kept')}>
                  {sending ? 'Waiting for wallet…' : `Sign the result (${c.status}) and close`}
                </Button>
              ) : null}
              {confirmEnd ? null : (
                <View className="flex-row flex-wrap items-center gap-x-6 gap-y-1 pt-1">
                  <TextAction
                    color={OWL.violet}
                    onPress={() => void Linking.openURL(explorerUrl(open.signature, open.cluster))}
                  >
                    View on Solana
                  </TextAction>
                  <TextAction disabled={check.isFetching} onPress={() => void check.refetch()}>
                    {check.isFetching ? 'Checking…' : 'Re-check'}
                  </TextAction>
                  {!c || c.status === 'active' ? (
                    <TextAction color={OWL.fog} onPress={() => setConfirmEnd(true)}>
                      End early
                    </TextAction>
                  ) : null}
                </View>
              )}
              {!c || c.status === 'active' ? (
                confirmEnd ? (
                  <View className="gap-2">
                    <Text style={{ color: OWL.amber, fontSize: 14, lineHeight: 20 }}>
                      Ending early is written on Solana as broken and resets your streak. Sure?
                    </Text>
                    <View className="flex-row gap-2">
                      <Button
                        className="flex-1"
                        isDisabled={sending}
                        size="sm"
                        variant="danger"
                        onPress={() => void signResult(false, true)}
                      >
                        {sending ? 'Waiting for wallet…' : 'Yes, end it'}
                      </Button>
                      <Button className="flex-1" size="sm" variant="ghost" onPress={() => setConfirmEnd(false)}>
                        Keep going
                      </Button>
                    </View>
                  </View>
                ) : null
              ) : null}
            </Card>
          </Rise>
        ) : (
          <Rise className="gap-3" index={2}>
            {PLEDGE_RULES.map((r) => {
              const on = rule === r.id
              return (
                <PressScale
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  key={r.id}
                  onPress={() => setRule(r.id)}
                  style={{
                    backgroundColor: on ? 'rgba(156,140,255,0.08)' : OWL.card,
                    borderColor: on ? OWL.violet : OWL.line,
                    borderRadius: 16,
                    borderWidth: on ? 2 : 1,
                    flexDirection: 'row',
                    gap: 14,
                    padding: 16,
                  }}
                >
                  <View
                    style={{
                      alignItems: 'center',
                      borderColor: on ? OWL.violet : OWL.fog,
                      borderRadius: 999,
                      borderWidth: 2,
                      height: 22,
                      justifyContent: 'center',
                      marginTop: 2,
                      width: 22,
                    }}
                  >
                    {on ? (
                      <Animated.View
                        entering={ZoomIn.springify().damping(12).reduceMotion(ReduceMotion.System)}
                        style={{ backgroundColor: OWL.violet, borderRadius: 999, height: 10, width: 10 }}
                      />
                    ) : null}
                  </View>
                  <View className="flex-1 gap-1">
                    <Text style={{ color: OWL.text, fontSize: 16, fontWeight: '600' }}>{r.title}</Text>
                    <Text style={{ color: OWL.fog, fontSize: 14, lineHeight: 20 }}>{r.detail}</Text>
                  </View>
                </PressScale>
              )
            })}

            <Card className="gap-2 p-4">
              <Label>Written on Solana exactly as</Label>
              <Text
                style={{
                  backgroundColor: OWL.bg,
                  borderRadius: 10,
                  color: OWL.text,
                  fontFamily: 'monospace',
                  fontSize: 12,
                  lineHeight: 18,
                  padding: 12,
                }}
              >
                {pledgeMemo({
                  days: PLEDGE_DAYS,
                  rule,
                  start: previewAt,
                  tzOffsetMin: -new Date(previewAt).getTimezoneOffset(),
                })}
              </Text>
              <Text style={{ color: isMainnet ? OWL.fog : OWL.amber, fontSize: 12, lineHeight: 18 }}>
                {isMainnet
                  ? 'Solana mainnet. Network fee about 0.000005 SOL. Owlbrake never moves your funds.'
                  : cluster.id === 'solana:devnet'
                    ? 'Network: Devnet (test network). Owlbrake pays the fee: you only approve in your wallet. Switch to Mainnet in Settings for a real pledge.'
                    : `Network: ${cluster.label} (test network, free). Switch to Mainnet in Settings for a real pledge.`}
              </Text>
            </Card>

            {cluster.id !== 'solana:devnet' || needSol ? <TestSolCard address={account.address} /> : null}

            <Button isDisabled={sending} size="lg" onPress={() => void signPledge()}>
              {sending ? 'Waiting for wallet…' : 'Sign pledge with wallet'}
            </Button>
          </Rise>
        )}

        {mine.some((p) => p.result) ? (
          <View className="gap-2">
            <Label>History</Label>
            {mine
              .filter((p) => p.result)
              .map((p) => (
                <Card className="flex-row items-center justify-between p-4" key={p.signature}>
                  <View className="flex-1 flex-row items-center gap-3">
                    <View
                      style={{
                        backgroundColor: p.result!.kept ? OWL.calm : OWL.ember,
                        borderRadius: 999,
                        height: 10,
                        width: 10,
                      }}
                    />
                    <View className="flex-1">
                      <Text style={{ color: OWL.text, fontSize: 15 }}>{ruleOf(p.rule).title}</Text>
                      <Text style={{ color: OWL.fog, fontSize: 12 }}>
                        {p.result!.kept ? 'Kept' : 'Broken'} · {new Date(p.start).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                  <ExplorerLink cluster={p.cluster} label="Proof" signature={p.result!.signature} />
                </Card>
              ))}
          </View>
        ) : null}

        <CoinGeckoCredit extra="trades checked onchain" />
      </ShellUiPage>
      {error ? <Toast message={error} onHide={hideError} /> : null}
    </View>
  )
}
