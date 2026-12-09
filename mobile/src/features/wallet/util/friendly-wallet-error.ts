/** Turns raw Mobile Wallet Adapter / RPC errors into one plain sentence. */
export function friendlyWalletError(e: unknown): string {
  const raw =
    e instanceof Error
      ? e.message
      : e && typeof e === 'object' && 'message' in e
        ? String(e.message)
        : typeof e === 'string' && e.trim()
          ? e
          : 'Unknown error occurred'
  const m = raw.toLowerCase()
  if (
    /declin|reject|cancel|denied|not authori[sz]ed|authorization_failed|authorization request failed|user refused/.test(
      m,
    )
  ) {
    return 'You cancelled in the wallet. Nothing was signed and nothing was sent.'
  }
  if (
    /no (compatible )?wallet|activitynotfound|no installed wallet|session_establishment|failed to establish/.test(m)
  ) {
    return 'No wallet app answered. Install Phantom or Solflare, open it once, then try again.'
  }
  if (/not enough sol|insufficient|0x1\b|lamports|attempt to debit an account but found no record/.test(m)) {
    return 'Not enough SOL for the network fee (about 0.000005 SOL). Add a little SOL and try again.'
  }
  if (/blockhash|expired|timed? ?out|timeout/.test(m)) {
    return 'The network was slow and the request expired. Nothing was sent. Try again.'
  }
  if (/network request failed|fetch failed/.test(m)) {
    return "Can't reach Solana right now. Check your internet and try again."
  }
  return raw
}
