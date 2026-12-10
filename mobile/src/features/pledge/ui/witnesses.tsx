import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { AppState, Linking, Share, Text, View } from 'react-native'

import { fetchWitnesses, witnessLink } from '@/features/api/owlbrake-api'
import { OWL, TextAction } from '@/features/ui/owl'
import { explorerUrl, type Pledge, PLEDGE_RULES } from '@/features/pledge/util/pledge'
import { ellipsify } from '@/features/wallet/util/ellipsify'

function ago(ms: number | null): string {
  if (!ms) return ''
  const m = Math.max(1, Math.round((Date.now() - ms) / 60_000))
  return m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`
}

/** Friends who signed on Solana that they saw this pledge. Shared as a Blink link. */
export function Witnesses({ pledge }: { pledge: Pledge }) {
  const q = useQuery({
    queryFn: () => fetchWitnesses(pledge.signature, pledge.cluster),
    queryKey: ['owlbrake', 'witnesses', pledge.signature, pledge.cluster],
    staleTime: 30_000,
  })
  const { refetch } = q

  // A friend usually signs while you're in another app: look again when you come back.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') void refetch()
    })
    return () => sub.remove()
  }, [refetch])

  const rule = PLEDGE_RULES.find((r) => r.id === pledge.rule)
  const free = pledge.cluster === 'solana:devnet'

  async function invite() {
    await Share.share({
      message:
        `I made a ${pledge.days}-day trading promise on Solana: ${rule?.title ?? pledge.rule}. ` +
        `Be my witness? One tap with your wallet${free ? ', free' : ''}: ${witnessLink(pledge.signature, pledge.cluster)}`,
    })
  }

  const list = q.data ?? []
  return (
    <View className="gap-2" style={{ borderColor: OWL.line, borderTopWidth: 1, paddingTop: 14 }}>
      <Text style={{ color: OWL.text, fontSize: 15, fontWeight: '600' }}>
        {list.length === 0 ? 'Witnesses' : list.length === 1 ? '1 witness' : `${list.length} witnesses`}
      </Text>
      {q.isLoading ? (
        <Text style={{ color: OWL.fog, fontSize: 13 }}>Looking on Solana…</Text>
      ) : list.length === 0 ? (
        <Text style={{ color: OWL.fog, fontSize: 13, lineHeight: 19 }}>
          A friend who signs as your witness makes the promise harder to drop. They need a Solana wallet, not this app.
        </Text>
      ) : (
        list.slice(0, 5).map((w) => (
          <View className="flex-row items-center gap-2" key={w.wallet}>
            <View style={{ backgroundColor: OWL.violet, borderRadius: 4, height: 8, width: 8 }} />
            <Text style={{ color: OWL.text, flex: 1, fontSize: 14 }}>{ellipsify(w.wallet, 4)}</Text>
            <TextAction color={OWL.fog} onPress={() => void Linking.openURL(explorerUrl(w.signature, pledge.cluster))}>
              {ago(w.time) || 'Proof'}
            </TextAction>
          </View>
        ))
      )}
      {list.length > 5 ? <Text style={{ color: OWL.fog, fontSize: 13 }}>and {list.length - 5} more</Text> : null}
      <View className="flex-row">
        <TextAction color={OWL.violet} onPress={() => void invite()}>
          {list.length ? 'Ask another friend' : 'Ask a friend to witness'}
        </TextAction>
      </View>
    </View>
  )
}
