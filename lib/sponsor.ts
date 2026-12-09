// Sponsored pledge fees (devnet only). Owlbrake's own devnet wallet pays the network fee so a
// wallet with 0 SOL (e.g. a judge's Fake Wallet) can still write its pledge on Solana.
// The server only ever co-signs a transaction it built itself: one Memo instruction carrying an
// Owlbrake pledge/result note, signed by the user. Any change by the client breaks our signature.

const PLEDGE = /^owlbrake:pledge:v1:(no-night|no-revenge|max-trades):\d{1,2}d:\d{10}:tz[+-]\d{1,4}$/;
const RESULT = /^owlbrake:result:v1:[1-9A-HJ-NP-Za-km-z]{16}:(kept|broken)$/;

/** Only Owlbrake's own note formats can be sponsored. */
export function isSponsorableMemo(memo: string): boolean {
  return memo.length <= 120 && (PLEDGE.test(memo) || RESULT.test(memo));
}

/** Parses SPONSOR_SECRET_KEY: a JSON array of 64 numbers (the Solana CLI keypair format). */
export function parseSecretKey(raw: string | undefined): Uint8Array | null {
  if (!raw) return null;
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr) || arr.length !== 64 || !arr.every((n) => Number.isInteger(n) && n >= 0 && n < 256)) {
      return null;
    }
    return Uint8Array.from(arr);
  } catch {
    return null;
  }
}

// Per-wallet limit on top of the per-IP one: 6 sponsored notes per wallet per hour.
const WALLET_WINDOW_MS = 60 * 60_000;
const WALLET_MAX = 6;
const walletHits = new Map<string, { start: number; count: number }>();

export function walletOverLimit(wallet: string, now = Date.now()): boolean {
  const h = walletHits.get(wallet);
  if (!h || now - h.start > WALLET_WINDOW_MS) {
    walletHits.set(wallet, { start: now, count: 1 });
    return false;
  }
  h.count++;
  return h.count > WALLET_MAX;
}
