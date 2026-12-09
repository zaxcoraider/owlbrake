import { getPrimarySkrDomain, getSkrDomains } from '@solana-mobile/skr-domain'
import type { Address } from '@solana/kit'
import { useQuery } from '@tanstack/react-query'

import { mainnetRpc } from '@/features/wallet/data-access/mainnet-rpc'

/**
 * The wallet's .skr name: its primary name if set, else the first name it owns.
 * (Tested 9 Dec on mainnet: most Seeker owners hold a .skr name but never set a primary one.)
 */
export function useGetPrimarySkrDomain(address: Address) {
  return useQuery({
    queryFn: async () => {
      const primary = await getPrimarySkrDomain(mainnetRpc, address)
      if (primary) return primary
      const all = await getSkrDomains(mainnetRpc, address)
      return all[0] ?? null
    },
    queryKey: ['get-primary-skr-domain', address],
    // Names rarely change; don't hit the public mainnet RPC on every mount.
    retry: 1,
    staleTime: 60 * 60 * 1000,
  })
}
