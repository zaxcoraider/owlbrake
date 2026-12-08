import { useStore } from '@nanostores/react'
import { useMobileWallet } from '@wallet-ui/react-native-kit'

import { sampleModeStore } from '@/features/core/data-access/owlbrake-storage'

// A real, public, very active Solana trader wallet. Always labelled as a sample in the UI.
export const SAMPLE_WALLET = 'D5DZxcFQ8uH3MLxvYu14P1B4BJyAv24xZWCe1eNB5dXK'

/** The wallet the app shows: the connected one, else the sample (if the user chose it), else none. */
export function useViewWallet() {
  const { account } = useMobileWallet()
  const sample = useStore(sampleModeStore)
  const address = account?.address ?? (sample ? SAMPLE_WALLET : null)
  return { account, address, isSample: !account && sample }
}
