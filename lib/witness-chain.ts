import "server-only";
import {
  Connection,
  Keypair,
  type ParsedTransactionWithMeta,
  PublicKey,
} from "@solana/web3.js";
import { parseSecretKey } from "@/lib/sponsor";
import {
  MEMO_PROGRAM,
  type ParsedPledge,
  parsePledgeMemo,
  RPC,
  type WitnessCluster,
  witnessMemo,
  witnessReference,
} from "@/lib/witness";

// On-chain reads for pledge witnesses. Owlbrake's sponsor wallet signs as fee payer on devnet,
// so "the person" in a transaction is the signer that is not the sponsor.

const sponsorKey = (() => {
  const secret = parseSecretKey(process.env.SPONSOR_SECRET_KEY);
  return secret ? Keypair.fromSecretKey(secret) : null;
})();
export const sponsor = () => sponsorKey;

export const connectionFor = (c: WitnessCluster) =>
  new Connection(RPC[c], "confirmed");

function memoOf(tx: ParsedTransactionWithMeta): string | null {
  for (const ix of tx.transaction.message.instructions) {
    if (
      ix.programId.equals(MEMO_PROGRAM) &&
      "parsed" in ix &&
      typeof ix.parsed === "string"
    )
      return ix.parsed;
  }
  return null;
}

function personOf(tx: ParsedTransactionWithMeta): string | null {
  const sp = sponsorKey?.publicKey.toBase58();
  const signer = tx.transaction.message.accountKeys.find(
    (k) => k.signer && k.pubkey.toBase58() !== sp,
  );
  return signer ? signer.pubkey.toBase58() : null;
}

/** closed: the pledger already wrote its result (kept, or broken / ended early). */
export type ChainPledge = ParsedPledge & { wallet: string; closed: boolean };

/** The pledge behind a signature, or null if it is not a confirmed Owlbrake pledge. */
export async function loadPledge(
  c: WitnessCluster,
  signature: string,
): Promise<ChainPledge | null> {
  const tx = await connectionFor(c).getParsedTransaction(signature, {
    commitment: "confirmed",
    maxSupportedTransactionVersion: 0,
  });
  if (!tx || tx.meta?.err) return null;
  const memo = memoOf(tx);
  const pledge = memo ? parsePledgeMemo(memo) : null;
  const wallet = personOf(tx);
  if (!pledge || !wallet) return null;
  // Only the pledger's transactions after the pledge, looking for its result note.
  const later = await connectionFor(c).getSignaturesForAddress(
    new PublicKey(wallet),
    { limit: 1000, until: signature },
  );
  const resultPrefix = `owlbrake:result:v1:${signature.slice(0, 16)}:`;
  const closed = later.some(
    (s) => !s.err && (s.memo ?? "").includes(resultPrefix),
  );
  return { ...pledge, closed, wallet };
}

export type Witness = {
  wallet: string;
  signature: string;
  time: number | null;
};

/** Everyone who signed as a witness of this pledge, oldest first, one entry per wallet. */
export async function loadWitnesses(
  c: WitnessCluster,
  pledgeSig: string,
  pledger?: string,
): Promise<Witness[]> {
  const conn = connectionFor(c);
  const sigs = (
    await conn.getSignaturesForAddress(witnessReference(pledgeSig), {
      limit: 50,
    })
  ).filter((s) => !s.err);
  if (!sigs.length) return [];
  const txs = await conn.getParsedTransactions(
    sigs.map((s) => s.signature),
    { commitment: "confirmed", maxSupportedTransactionVersion: 0 },
  );
  const want = witnessMemo(pledgeSig);
  const out = new Map<string, Witness>();
  txs.forEach((tx, i) => {
    if (!tx || tx.meta?.err || memoOf(tx) !== want) return;
    const wallet = personOf(tx);
    if (!wallet || wallet === pledger) return;
    const w = {
      signature: sigs[i].signature,
      time: tx.blockTime ? tx.blockTime * 1000 : null,
      wallet,
    };
    const prev = out.get(wallet);
    if (!prev || (w.time ?? 0) < (prev.time ?? 0)) out.set(wallet, w);
  });
  return [...out.values()].sort((a, b) => (a.time ?? 0) - (b.time ?? 0));
}
