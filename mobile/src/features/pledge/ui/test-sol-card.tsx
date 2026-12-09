// On devnet/testnet with (almost) no SOL, explain and help before the user hits "Sign".
// Judges test with Fake Wallet, which starts at 0 SOL: without this, the pledge just fails.
import type { Address } from '@solana/kit'
import { Button } from 'heroui-native/button'
import { Card } from 'heroui-native/card'
import { Linking, Share, Text, View } from 'react-native'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { Rise } from '@/features/ui/motion'
import { Label, OWL } from '@/features/ui/owl'
import { FAUCET_URL, isTestCluster } from '@/features/wallet/data-access/request-test-sol'
import { useGetBalance } from '@/features/wallet/data-access/use-get-balance'

const ENOUGH = 50_000n // lamports: ~10 pledge fees

export function TestSolCard({ address }: { address: Address }) {
  const { cluster } = useAppCluster()
  const balance = useGetBalance(address)

  if (!isTestCluster(cluster.id) || balance.data === undefined) return null
  if (balance.data.value >= ENOUGH) return null

  return (
    <Rise>
      <Card className="gap-3 p-4" style={{ borderLeftColor: OWL.amber, borderLeftWidth: 4 }}>
        <Label color={OWL.amber}>Needs a little test SOL</Label>
        <Text style={{ color: OWL.text, fontSize: 14, lineHeight: 20 }}>
          This wallet has no SOL on {cluster.label}, so it can&apos;t pay the tiny network fee. Test SOL is free and
          worthless (test network only):
        </Text>
        <View className="gap-1">
          <Text style={{ color: OWL.fog, fontSize: 13, lineHeight: 19 }}>1. Copy your wallet address</Text>
          <Text style={{ color: OWL.fog, fontSize: 13, lineHeight: 19 }}>
            2. Paste it at faucet.solana.com, pick {cluster.label}, tap Confirm
          </Text>
          <Text style={{ color: OWL.fog, fontSize: 13, lineHeight: 19 }}>3. Come back and tap Re-check</Text>
        </View>
        <View className="flex-row gap-2">
          <Button className="flex-1" size="sm" variant="outline" onPress={() => void Share.share({ message: address })}>
            Copy address
          </Button>
          <Button className="flex-1" size="sm" variant="outline" onPress={() => void Linking.openURL(FAUCET_URL)}>
            Open faucet ↗
          </Button>
        </View>
        <Button isDisabled={balance.isFetching} size="sm" variant="ghost" onPress={() => void balance.refetch()}>
          {balance.isFetching ? 'Checking…' : 'Re-check balance'}
        </Button>
      </Card>
    </Rise>
  )
}
