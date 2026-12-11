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
    {
      symbol: string | null
      name: string | null
      imageUrl: string | null
      priceUsd: number | null
      /** Pool liquidity now, in USD (CoinGecko onchain). */
      liquidityUsd?: number | null
    }
  >
  source: string
}

const TIMEOUT_MS = 25_000

export async function fetchTrades(wallet: string, days = 90): Promise<TradesResponse> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  let res: Response
  try {
    res = await fetch(`${API_URL}/api/trades?wallet=${encodeURIComponent(wallet)}&days=${days}`, {
      signal: ctrl.signal,
    })
  } catch (e) {
    throw new Error(
      ctrl.signal.aborted
        ? 'Owlbrake server is taking too long. Try again in a minute.'
        : "Can't reach the Owlbrake server. Check your internet and try again.",
      { cause: e },
    )
  } finally {
    clearTimeout(timer)
  }
  const body = await res.json().catch(() => null) // a down server may answer with an HTML page
  if (!res.ok || !body) {
    throw new Error(body?.error ?? `Owlbrake server had a problem (${res.status}). Try again in a minute.`)
  }
  return body as TradesResponse
}

export type Witness = { wallet: string; signature: string; time: number | null }

/** Wallets that signed as witnesses of a pledge (read from Solana by the backend). */
export async function fetchWitnesses(pledgeSig: string, cluster: string): Promise<Witness[]> {
  const c = cluster.replace('solana:', '')
  const res = await fetch(`${API_URL}/api/witnesses?pledge=${encodeURIComponent(pledgeSig)}&cluster=${c}`)
  const body = await res.json().catch(() => null)
  if (!res.ok || !body) throw new Error(body?.error ?? "Couldn't load witnesses right now.")
  return body.witnesses as Witness[]
}

/** Short share link (owlbrake.app/w/...) that opens the witness Blink; the friend signs with their own wallet. */
export function witnessLink(pledgeSig: string, cluster: string): string {
  return `https://owlbrake.app/w/${pledgeSig}?c=${cluster.replace('solana:', '')}`
}

export type RiskLevel = 'high' | 'medium' | 'low'
export type TokenCheckResponse = {
  token: {
    address: string
    name: string | null
    symbol: string | null
    imageUrl: string | null
    priceUsd: number | null
    liquidityUsd: number | null
    volume24hUsd: number | null
    fdvUsd: number | null
    gtScore: number | null
    holders: number | null
    poolCreatedAt: string | null
    change1hPct: number | null
    change24hPct: number | null
  }
  risk: { level: RiskLevel; flags: { id: string; level: RiskLevel; text: string }[]; good: string[] }
  checkedAt: string
  source: string
}

/** "Check before you buy": a token's risk flags from CoinGecko data (token mint or pool address). */
export async function fetchTokenCheck(address: string): Promise<TokenCheckResponse> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  let res: Response
  try {
    res = await fetch(`${API_URL}/api/token-check?address=${encodeURIComponent(address)}`, { signal: ctrl.signal })
  } catch (e) {
    throw new Error(
      ctrl.signal.aborted
        ? 'Owlbrake server is taking too long. Try again in a minute.'
        : "Can't reach the Owlbrake server. Check your internet and try again.",
      { cause: e },
    )
  } finally {
    clearTimeout(timer)
  }
  const body = await res.json().catch(() => null)
  if (!res.ok || !body) {
    throw new Error(body?.error ?? `Owlbrake server had a problem (${res.status}). Try again in a minute.`)
  }
  return body as TokenCheckResponse
}
