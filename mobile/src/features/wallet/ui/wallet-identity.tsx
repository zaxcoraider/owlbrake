// Who this wallet is, Seeker-style: its .skr name (if it has one) instead of a raw address,
// and a "Seeker" badge when it holds the Seeker Genesis Token. Both are read from mainnet,
// whatever network the app uses. While loading, or on any error, it simply shows the address.
import type { Address } from '@solana/kit'
import { Text, View } from 'react-native'
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated'

import { OWL } from '@/features/ui/owl'
import { useGetPrimarySkrDomain } from '@/features/wallet/data-access/use-get-primary-skr-domain'
import { useHasSeekerGenesisToken } from '@/features/wallet/data-access/use-has-seeker-genesis-token'
import { ellipsify } from '@/features/wallet/util/ellipsify'

export function SeekerBadge() {
  return (
    <Animated.View
      accessibilityLabel="Verified Seeker owner"
      entering={FadeIn.duration(400).reduceMotion(ReduceMotion.System)}
      style={{
        alignItems: 'center',
        backgroundColor: 'rgba(156,140,255,0.14)',
        borderColor: 'rgba(156,140,255,0.45)',
        borderRadius: 999,
        borderWidth: 1,
        flexDirection: 'row',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 2,
      }}
    >
      <Text style={{ color: OWL.violet, fontSize: 11 }}>◆</Text>
      <Text style={{ color: OWL.violet, fontSize: 11, fontWeight: '700', letterSpacing: 0.6 }}>SEEKER</Text>
    </Animated.View>
  )
}

/** One line: ".skr name or short address" + optional Seeker badge. `prefix` goes before the name. */
export function WalletIdentity({ address, prefix = '' }: { address: string; prefix?: string }) {
  const skr = useGetPrimarySkrDomain(address as Address)
  const sgt = useHasSeekerGenesisToken(address as Address)
  const name = skr.data ?? null
  return (
    <View className="flex-row flex-wrap items-center gap-2">
      <Text style={{ color: name ? OWL.text : OWL.fog, fontWeight: name ? '600' : '400' }}>
        {prefix}
        {name ?? ellipsify(address, 5)}
      </Text>
      {name ? <Text style={{ color: OWL.fog, fontSize: 12 }}>{ellipsify(address, 4)}</Text> : null}
      {sgt.data ? <SeekerBadge /> : null}
    </View>
  )
}
