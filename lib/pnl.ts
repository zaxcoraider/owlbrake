// Profit/loss per trade for one wallet, from its swap history.
// Pure functions, no imports: unit-tested in lib/pnl.test.ts.
//
// CoinGecko's trade `kind` (buy/sell) describes the pool's side, not the wallet's,
// so we work from what the wallet GAVE and GOT in each swap instead.
// "Cash" = SOL, USDC, USDT. Getting a non-cash token = a buy; giving one away = a sell.
// Cost basis uses the average-cost method per token.

export const CASH_MINTS: ReadonlySet<string> = new Set([
  "So11111111111111111111111111111111111111112", // SOL (wrapped)
  "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", // USDC
  "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB", // USDT
]);

/** One swap the wallet made, as CoinGecko reports it (numbers already parsed). */
export type RawTrade = {
  txHash: string;
  time: string; // ISO timestamp from the chain
  gaveMint: string;
  gaveAmount: number;
  gavePriceUsd: number;
  gotMint: string;
  gotAmount: number;
  gotPriceUsd: number;
  volumeUsd: number;
};

/** A trade from the wallet's point of view, with PnL on the sell side. */
export type WalletTrade = {
  txHash: string;
  time: string;
  /** buy = cash→token, sell = token→cash, swap = token→token, convert = cash→cash */
  action: "buy" | "sell" | "swap" | "convert";
  boughtMint: string | null;
  soldMint: string | null;
  usd: number;
  /** Realised profit/loss of the sold token. null = no sell, or bought before our history starts. */
  pnlUsd: number | null;
  /** Seconds between opening the position and this sell. null when unknown. */
  holdSeconds: number | null;
};

export type PnlSummary = {
  trades: number;
  buys: number;
  sells: number;
  sellsWithPnl: number;
  /** Sells we can't price because the buy happened before our history window. */
  sellsUnknownCost: number;
  realisedPnlUsd: number;
  wins: number;
  losses: number;
};

type Position = { amount: number; costUsd: number; openedAt: number };

/** Allow tiny rounding differences when a sell empties a position. */
const DUST = 0.001;

const valueOf = (amount: number, price: number) =>
  Number.isFinite(amount) && Number.isFinite(price) ? amount * price : 0;

export function computeWalletPnl(raw: RawTrade[]): { trades: WalletTrade[]; summary: PnlSummary } {
  const sorted = [...raw].sort((a, b) => Date.parse(a.time) - Date.parse(b.time));
  const positions = new Map<string, Position>();
  const out: WalletTrade[] = [];

  for (const t of sorted) {
    const at = Date.parse(t.time);
    const gaveCash = CASH_MINTS.has(t.gaveMint);
    const gotCash = CASH_MINTS.has(t.gotMint);
    const paidUsd = valueOf(t.gaveAmount, t.gavePriceUsd) || t.volumeUsd;
    const receivedUsd = valueOf(t.gotAmount, t.gotPriceUsd) || t.volumeUsd;

    let pnlUsd: number | null = null;
    let holdSeconds: number | null = null;

    // Selling side: the wallet gave away a non-cash token.
    if (!gaveCash) {
      const pos = positions.get(t.gaveMint);
      if (pos && pos.amount > 0 && t.gaveAmount <= pos.amount * (1 + DUST)) {
        const share = Math.min(1, t.gaveAmount / pos.amount);
        const costBasis = pos.costUsd * share;
        pnlUsd = receivedUsd - costBasis;
        holdSeconds = Math.max(0, Math.round((at - pos.openedAt) / 1000));
        const before = pos.amount;
        pos.amount -= t.gaveAmount;
        pos.costUsd -= costBasis;
        // Sold (almost) everything: close the position so the next buy starts fresh.
        if (pos.amount <= before * DUST) positions.delete(t.gaveMint);
      } else {
        // Bought before our history window (or more sold than we saw bought): never guess.
        positions.delete(t.gaveMint);
      }
    }

    // Buying side: the wallet received a non-cash token.
    if (!gotCash) {
      const pos = positions.get(t.gotMint) ?? { amount: 0, costUsd: 0, openedAt: at };
      pos.amount += t.gotAmount;
      pos.costUsd += paidUsd;
      positions.set(t.gotMint, pos);
    }

    const action: WalletTrade["action"] =
      gaveCash && gotCash ? "convert" : gaveCash ? "buy" : gotCash ? "sell" : "swap";

    out.push({
      txHash: t.txHash,
      time: t.time,
      action,
      boughtMint: gotCash ? null : t.gotMint,
      soldMint: gaveCash ? null : t.gaveMint,
      usd: t.volumeUsd || Math.max(paidUsd, receivedUsd),
      pnlUsd,
      holdSeconds,
    });
  }

  const sellSide = out.filter((t) => t.soldMint !== null);
  const priced = sellSide.filter((t) => t.pnlUsd !== null);
  const summary: PnlSummary = {
    trades: out.length,
    buys: out.filter((t) => t.boughtMint !== null).length,
    sells: sellSide.length,
    sellsWithPnl: priced.length,
    sellsUnknownCost: sellSide.length - priced.length,
    realisedPnlUsd: priced.reduce((s, t) => s + (t.pnlUsd ?? 0), 0),
    wins: priced.filter((t) => (t.pnlUsd ?? 0) > 0).length,
    losses: priced.filter((t) => (t.pnlUsd ?? 0) < 0).length,
  };

  return { trades: out, summary };
}
