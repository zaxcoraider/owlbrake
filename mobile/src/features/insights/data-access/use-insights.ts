import { useQuery } from '@tanstack/react-query'

import { fetchTrades } from '@/features/api/owlbrake-api'
import { loadPhoneData } from '@/features/insights/data-access/phone-data'
import { buildInsights } from '@/features/insights/util/insights'

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

/** usePhone: only for the user's own wallet. Mixing this phone's habits with someone else's trades is meaningless. */
export function useInsights(wallet: string | null, usePhone: boolean) {
  return useQuery({
    enabled: !!wallet,
    queryFn: async () => {
      const [trades, phone] = await Promise.all([
        fetchTrades(wallet!, 90),
        usePhone ? loadPhoneData().catch(() => null) : null,
      ])
      const windowLabel = trades.capped ? `since ${fmtDate(trades.coveredFrom)}` : `last ${trades.window.days} days`
      const liquidity = Object.fromEntries(
        Object.entries(trades.tokens).map(([mint, t]) => [mint, t.liquidityUsd ?? null]),
      )
      const result = buildInsights(trades.trades, phone, { liquidity, windowLabel })
      return { ...result, hasPhoneAccess: phone !== null, phone, usePhone, trades, windowLabel }
    },
    queryKey: ['owlbrake', 'insights', wallet, usePhone],
    staleTime: 5 * 60_000,
  })
}
