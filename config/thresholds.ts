// Backend limits for Owlbrake. Every CoinGecko call costs a credit, even failed ones.

/** Max pages (100 rows each) fetched from the CoinGecko wallet PnL endpoint. */
export const MAX_PNL_PAGES = 5;

/** Max pages (300 trades each) fetched from the wallet trades endpoint, across all 30-day
 *  chunks: up to 3,600 trades. Very active wallets get their most recent 3,600 trades. */
export const MAX_TRADE_PAGES = 12;

/** Default and max history window for /api/trades, in days. */
export const DEFAULT_TRADE_DAYS = 90;
export const MAX_TRADE_DAYS = 180;

/** Max distinct tokens we look up names/prices for in one request (50 per CoinGecko call). */
export const MAX_TOKEN_LOOKUPS = 150;
