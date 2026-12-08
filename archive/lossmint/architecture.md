# Lossmint: Architecture

Simple on purpose: one web app, no database, no login. The CoinGecko key stays on the server.

## Stack
| Part | Choice | Why |
|---|---|---|
| App | **Next.js (App Router) + TypeScript** | One project for UI + server routes, deploys to Vercel in one step |
| Styling | Tailwind CSS | Fast |
| Wallet | `@solana/wallet-adapter-react` (Phantom, Solflare, Backpack) | Standard |
| Solana | `@solana/web3.js`, `@solana/spl-token` | Burn + close token accounts |
| Selling | **Jupiter Swap API** | Best route to sell any token |
| Market data | **CoinGecko Pro API** (Analyst key) | Prices, liquidity, token info, wallet PnL |
| RPC | Helius free tier (or other mainnet RPC) | Public RPC is too rate-limited |
| Hosting | Vercel | Free, live link for judges |

## Big picture
```
 Browser (user's wallet)                    Our server (Next.js API routes)          Outside
 ┌──────────────────────┐   /api/scan     ┌──────────────────────────┐   key     ┌────────────────┐
 │ Connect wallet        │ ─────────────▶ │ scan: merge + classify    │ ───────▶ │ CoinGecko API  │
 │ Sell / Burn / Keep UI │ ◀───────────── │ cache (in memory, 60s)    │ ◀─────── │ (prices, pools,│
 │ Preview               │                └──────────────────────────┘          │  info, PnL)    │
 │ Build + sign txs      │ ── quote/swap ──────────────────────────────────────▶ │ Jupiter API    │
 │ Make CSV report       │ ── send txs ────────────────────────────────────────▶ │ Solana RPC     │
 └──────────────────────┘                                                         └────────────────┘
```
- The **CoinGecko key is only used server-side** (`/api/*` routes). It never reaches the browser.
- **Transactions are built in the browser and signed by the user's wallet.** Our server never touches keys or funds.
- **The report is generated in the browser.** We store no user data.

## CoinGecko endpoints we use
Base: `https://pro-api.coingecko.com/api/v3`, header `x-cg-pro-api-key`, network `solana`.

| Need | Endpoint | Notes |
|---|---|---|
| What the wallet holds | `/onchain/wallets/{address}/balances` | Cross-check with RPC token accounts |
| Cost basis / PnL | `/onchain/wallets/{address}/pnl` | **Verify on day 1** for Solana memecoins |
| Prices (many at once) | `/onchain/simple/networks/solana/token_price/{addresses}` | Comma-separated, batch |
| Token details (many) | `/onchain/networks/solana/tokens/multi/{addresses}` | Name, symbol, image, market data |
| Token info + safety | `/onchain/networks/solana/tokens/{address}/info` | Socials, security signals |
| Liquidity | `/onchain/networks/solana/tokens/{token_address}/pools` | Best pool's reserve in USD = "can it be sold?" |
| Price history (fallback cost basis) | `/onchain/networks/solana/tokens/{token_address}/ohlcv/{timeframe}` | Only if PnL endpoint fails |
| Swap history (fallback) | `/onchain/networks/{network}/wallets/{address}/trades` | Only if PnL endpoint fails |

Every response is cached in memory for ~60s to save credits (500k/month, 500/min).

## Solana pieces
- **Scan:** `getParsedTokenAccountsByOwner` for both SPL Token and Token-2022 programs, which also finds empty accounts.
- **Burn pile:** per token, a `burn` (full balance) then `closeAccount` (rent goes back to the user). Pack ~8–10 tokens per transaction.
- **Sell pile:** Jupiter quote, then a swap transaction signed by the user. After the swap confirms, close the now-empty account.
- **Empty accounts:** `closeAccount` only.
- **Safety:** simulate every transaction before asking for a signature. Skip and report anything that fails simulation. Never mix a "Keep" token into any instruction.

## Classification (first version, tune later)
```
if token is SOL, USDC, USDT, or user marked Keep        → KEEP
else if unrealised PnL > 0                               → KEEP (default, user can change)
else if best pool liquidity ≥ $1,000
     and Jupiter quote exists
     and quote value > (swap fee + priority fee)
     and price impact < 15%                              → SELL
else                                                     → BURN
```
All thresholds live in one config file.

## Folder layout (planned)
```
/app
  page.tsx               landing + connect
  /scan/page.tsx         Sell / Burn / Keep board
  /review/page.tsx       preview + sign
  /done/page.tsx         results + report download
  /api/scan/route.ts     calls CoinGecko, classifies
/lib
  coingecko.ts           all CoinGecko calls (server only)
  solana.ts              scan, build burn/close txs
  jupiter.ts             quote + swap
  classify.ts            the rules above
  report.ts              CSV builder
/config/thresholds.ts
.env.example
```

## Environment variables
```
COINGECKO_API_KEY=        # server only, never NEXT_PUBLIC_
SOLANA_RPC_URL=           # Helius or other mainnet RPC
NEXT_PUBLIC_SOLANA_RPC_URL=  # browser RPC for sending txs (can be same, rate-limited key)
```
Real values go in `.env.local`, which git ignores.
