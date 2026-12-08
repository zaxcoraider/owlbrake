// Calls to the Owlbrake backend. The app never holds a CoinGecko key: the backend does.
// EXPO_PUBLIC_API_URL is visible in the APK, so it must only ever be a public URL.
// Default: the live backend. For a local backend on the emulator use http://10.0.2.2:3000.
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://owlbrake.vercel.app'

export type WalletTrade = {
  txHash: string
  time: string
  action: 'buy' | 'sell' | 'swap' | 'convert'
  boughtMint: string | null
  soldMint: string | null
  usd: number
  pnlUsd: number | null
  holdSeconds: number | null
}

export type TradesResponse = {
  wallet: string
  window: { from: string; to: string; days: number }
  capped: boolean
  /** Trades are complete from this time on (later than window.from when capped). */
  coveredFrom: string
  summary: {
    trades: number
    buys: number
    sells: number
    sellsWithPnl: number
    sellsUnknownCost: number
    realisedPnlUsd: number
    wins: number
    losses: number
  }
  trades: WalletTrade[]
  tokens: Record<
    string,
    { symbol: string | null; name: string | null; imageUrl: string | null; priceUsd: number | null }
  >
  source: string
}

export async function fetchTrades(wallet: string, days = 90): Promise<TradesResponse> {
  const res = await fetch(`${API_URL}/api/trades?wallet=${encodeURIComponent(wallet)}&days=${days}`)
  const body = await res.json()
  if (!res.ok) throw new Error(body?.error ?? `Backend error ${res.status}`)
  return body as TradesResponse
}
