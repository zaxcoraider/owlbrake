// All sorting rules live here so they're easy to tune.

/** A token needs at least this much USD in its pools to count as "sellable". */
export const MIN_LIQUIDITY_USD = 1_000;

/** A sale must be worth more than this (USD) to be worth the fees. Below it, burn. */
export const MIN_SELL_VALUE_USD = 0.5;

/** Max PnL pages to read (100 tokens each). Stops bot wallets from eating credits. */
export const MAX_PNL_PAGES = 5;

/** Max token accounts we handle in one scan. */
export const MAX_TOKEN_ACCOUNTS = 400;

/** Tokens we never touch by default (mint addresses). */
export const ALWAYS_KEEP_MINTS = new Set<string>([
  "So11111111111111111111111111111111111111112", // wrapped SOL
  "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", // USDC
  "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB", // USDT
]);
