import { useQuery } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Button } from 'heroui-native/button'
import { Card } from 'heroui-native/card'
import { useState } from 'react'
import { Linking, Pressable, Text, View } from 'react-native'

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
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { executeWalletSignAndSendTransaction } from '@/features/wallet/util/execute-wallet-sign-and-send-transaction'
import { formatError } from '@/features/wallet/util/format-error'

const CALM = '#3FBF9B'
const EMBER = '#E0604A'
const VIOLET = '#9C8CFF'

const ruleOf = (id: PledgeRuleId) => PLEDGE_RULES.find((r) => r.id === id)!

function ExplorerLink({ signature, cluster, label }: { signature: string; cluster: string; label: string }) {
  return (
    <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(explorerUrl(signature, cluster))}>
      <Text className="text-sm font-semibold" style={{ color: VIOLET }}>
        {label} ↗
      </Text>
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
  const [previewAt] = useState(now) // start time shown in the memo preview

  const mine = account ? pledges.filter((p) => p.wallet === account.address).sort((a, b) => b.start - a.start) : []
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
    try {
      const start = now()
      const base = { days: PLEDGE_DAYS, rule, start, tzOffsetMin: -new Date(start).getTimezoneOffset() }
      const signature = await send(pledgeMemo(base))
      const p: Pledge = { ...base, cluster: cluster.id, signature, wallet: account.address }
      owlStore.savePledge(p)
      setPledges(owlStore.getPledges())
    } catch (e) {
      setError(formatError(e))
    } finally {
      setSending(false)
    }
  }

  async function signResult(kept: boolean) {
    if (!open) return
    setSending(true)
    setError(null)
    try {
      const signature = await send(resultMemo(open, kept))
      owlStore.savePledge({ ...open, result: { at: now(), kept, signature } })
      setPledges(owlStore.getPledges())
    } catch (e) {
      setError(formatError(e))
    } finally {
      setSending(false)
    }
  }

  if (!account) {
    return (
      <ShellUiPage centered>
        <View className="gap-2">
          <Text className="text-3xl font-bold text-foreground">Make a promise you can&apos;t fudge</Text>
          <Text className="leading-relaxed text-foreground/70">
            Pick one rule for 7 days and sign it with your wallet. It&apos;s written on Solana, and Owlbrake checks it
            against your real trades.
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

  return (
    <ShellUiPage>
      <View className="flex-row items-center justify-between">
        <Text className="text-xs uppercase tracking-wide text-foreground/50">Kept in a row</Text>
        <Text className="text-xl font-bold" style={{ color: CALM }}>
          {streak(mine)} 🔥
        </Text>
      </View>

      {open ? (
        <Card
          className="gap-3 p-5"
          style={{ borderLeftColor: c?.status === 'broken' ? EMBER : CALM, borderLeftWidth: 4 }}
        >
          <Text className="text-xs uppercase tracking-wide text-foreground/50">Your pledge</Text>
          <Text className="text-2xl font-bold text-foreground">{ruleOf(open.rule).title}</Text>
          <Text className="text-sm text-foreground/70">{ruleOf(open.rule).detail}</Text>
          {check.isLoading ? (
            <Text className="text-foreground/60">Checking your trades…</Text>
          ) : check.error ? (
            <Text className="text-danger">{check.error.message}</Text>
          ) : c ? (
            <View className="gap-1">
              <Text className="text-lg font-semibold" style={{ color: c.status === 'broken' ? EMBER : CALM }}>
                {c.status === 'broken'
                  ? `Broken on ${new Date(c.breaks[0]).toLocaleString()}`
                  : c.status === 'kept'
                    ? 'Kept for all 7 days!'
                    : `Day ${c.dayNumber} of ${open.days}: kept so far`}
              </Text>
              {c.breaks.length > 1 ? (
                <Text className="text-sm text-foreground/60">{c.breaks.length} trades broke the rule.</Text>
              ) : null}
              <Text className="text-xs text-foreground/50">
                Ends {new Date(pledgeEnd(open)).toLocaleString()} · checked against your trades (Data by CoinGecko API)
              </Text>
            </View>
          ) : null}
          <ExplorerLink cluster={open.cluster} label="See your pledge on Solana" signature={open.signature} />
          {c && c.status !== 'active' ? (
            <Button isDisabled={sending} onPress={() => void signResult(c.status === 'kept')}>
              {sending ? 'Waiting for wallet…' : `Sign the result (${c.status}) and close`}
            </Button>
          ) : null}
          <Button size="sm" variant="ghost" onPress={() => void check.refetch()}>
            Re-check
          </Button>
        </Card>
      ) : (
        <Card className="gap-4 p-5">
          <Text className="text-xl font-bold text-foreground">Pick one rule for 7 days</Text>
          {PLEDGE_RULES.map((r) => (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ selected: rule === r.id }}
              key={r.id}
              onPress={() => setRule(r.id)}
              style={{
                borderColor: rule === r.id ? CALM : 'rgba(156,163,175,0.35)',
                borderRadius: 14,
                borderWidth: rule === r.id ? 2 : 1,
                padding: 14,
              }}
            >
              <Text className="font-semibold text-foreground">{r.title}</Text>
              <Text className="text-sm text-foreground/70">{r.detail}</Text>
            </Pressable>
          ))}
          <View className="gap-1">
            <Text className="text-xs uppercase tracking-wide text-foreground/50">Written on Solana as</Text>
            <Text className="font-mono text-xs text-foreground/80">
              {pledgeMemo({
                days: PLEDGE_DAYS,
                rule,
                start: previewAt,
                tzOffsetMin: -new Date(previewAt).getTimezoneOffset(),
              })}
            </Text>
          </View>
          <Text className="text-xs text-foreground/60">
            {isMainnet
              ? 'Solana mainnet. Network fee about 0.000005 SOL. Owlbrake never moves your funds.'
              : `Network: ${cluster.label} (test network, free). Switch to Mainnet in Settings for a real pledge.`}
          </Text>
          <Button isDisabled={sending} onPress={() => void signPledge()}>
            {sending ? 'Waiting for wallet…' : 'Sign pledge with wallet'}
          </Button>
        </Card>
      )}

      {error ? <Text className="text-danger">{error}</Text> : null}

      {mine.filter((p) => p.result).length ? (
        <View className="gap-2">
          <Text className="text-xs uppercase tracking-wide text-foreground/50">History</Text>
          {mine
            .filter((p) => p.result)
            .map((p) => (
              <View className="flex-row items-center justify-between" key={p.signature}>
                <Text className="text-sm text-foreground">
                  {p.result!.kept ? '✅' : '❌'} {ruleOf(p.rule).title}
                </Text>
                <ExplorerLink cluster={p.cluster} label="result" signature={p.result!.signature} />
              </View>
            ))}
        </View>
      ) : null}
    </ShellUiPage>
  )
}
