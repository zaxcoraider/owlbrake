// Devnet: Owlbrake's server pays the fee. It returns a memo transaction it already signed as fee
// payer; the user's wallet adds its own signature (the memo signer) and we send it.
import {
  getBase64EncodedWireTransaction,
  getBase64Encoder,
  getSignatureFromTransaction,
  getTransactionDecoder,
  type Signature,
  type Transaction,
} from '@solana/kit'

import { API_URL } from '@/features/api/owlbrake-api'
import type { SolanaClient } from '@/features/cluster/data-access/create-solana-client'

/** The sponsor couldn't help (not set up, empty, offline): the caller should let the user pay instead. */
export class SponsorUnavailableError extends Error {}

export async function executeSponsoredMemo({
  wallet,
  memo,
  client,
  signTransactions,
}: {
  wallet: string
  memo: string
  client: SolanaClient
  signTransactions: (tx: Transaction) => Promise<Transaction>
}): Promise<Signature> {
  // 1. Ask the server for a fee-paid transaction.
  let base64: string
  try {
    const res = await fetch(`${API_URL}/api/sponsor-pledge`, {
      body: JSON.stringify({ memo, wallet }),
      headers: { 'content-type': 'application/json' },
      method: 'POST',
    })
    const body = await res.json().catch(() => null)
    if (!res.ok || !body?.transaction) throw new Error(body?.error ?? `status ${res.status}`)
    base64 = body.transaction
  } catch (e) {
    throw new SponsorUnavailableError((e as Error).message, { cause: e })
  }

  // 2. The user's wallet signs (this is the approval screen). Wallet errors pass straight through.
  const unsigned = getTransactionDecoder().decode(getBase64Encoder().encode(base64))
  const signed = await signTransactions(unsigned)

  // 3. Send it and wait for confirmation.
  const wire = getBase64EncodedWireTransaction(signed)
  // Right after the wallet hands control back, Android may not have restored this app's network
  // yet (seen on the emulator: UnknownHostException for a split second). Retry briefly.
  await withNetworkRetry(() =>
    client.rpc.sendTransaction(wire, { encoding: 'base64', preflightCommitment: 'confirmed' }).send(),
  )
  const signature = getSignatureFromTransaction(signed)
  const deadline = Date.now() + 40_000
  while (Date.now() < deadline) {
    const { value } = await withNetworkRetry(() => client.rpc.getSignatureStatuses([signature]).send())
    const s = value[0]
    if (s?.err) throw new Error('The network rejected the pledge transaction.')
    if (s?.confirmationStatus === 'confirmed' || s?.confirmationStatus === 'finalized') return signature
    await new Promise((r) => setTimeout(r, 1200))
  }
  throw new Error('Sent, but the network is slow to confirm. Check the explorer link in a minute.')
}

const NETWORK_ERROR = /network request failed|fetch failed|unable to resolve host|unknownhost|timed? ?out/i

async function withNetworkRetry<T>(fn: () => Promise<T>, tries = 5): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await fn()
    } catch (e) {
      if (i >= tries || !NETWORK_ERROR.test(String((e as Error)?.message ?? e))) throw e
      await new Promise((r) => setTimeout(r, 700 * i))
    }
  }
}
