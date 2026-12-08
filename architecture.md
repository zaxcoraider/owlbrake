# Owlbrake: Architecture

Two parts: a **native Android app** (Expo / React Native, from the official Solana Mobile template) and a **small backend** (the Next.js app already in this repo) that holds the CoinGecko key. No database, no user accounts.

## Big picture
```
 ANDROID PHONE (the app)                                  OUR BACKEND (Vercel)              OUTSIDE
 ┌─────────────────────────────────────────┐             ┌──────────────────────────┐      ┌──────────────┐
 │ Wallet: Mobile Wallet Adapter (MWA)     │  /api/...   │ Next.js API routes       │ key  │ CoinGecko API│
 │  - connect, sign-in, sign pledge tx     │ ──────────▶ │  - trades + PnL per sell │ ───▶ │ (trades, PnL,│
 │ Usage module (Kotlin, on device only)   │ ◀────────── │  - token names/prices    │ ◀─── │  token data) │
 │  - app usage events + daily totals      │             │  - cache + rate limit    │      └──────────────┘
 │ Insights engine (TypeScript, on device) │             └──────────────────────────┘
 │ Local DB (SQLite): usage, trades, pledges│                                               ┌──────────────┐
 │ Background task (~15 min) → tilt score  │ ── send signed pledge tx ───────────────────▶ │ Solana RPC   │
 │ Local notifications                     │                                               │ (mainnet)    │
 └─────────────────────────────────────────┘                                               └──────────────┘
```
**Three rules shape everything:**
1. **No API key in the APK.** Anything in an APK can be extracted. All CoinGecko calls go through our backend. (Seeker track requirement.)
2. **Phone-usage data never leaves the phone.** Insights that use it are computed on the device. The backend only ever sees a public wallet address.
3. **We never move user funds.** The only transaction is the pledge memo, signed by the user in their wallet.

## Stack
| Part | Choice | Why |
|---|---|---|
| App | **Expo SDK 58 + React Native + TypeScript + Expo Router**, scaffolded 8 Dec with `npx solana-mobile@latest create mobile --template expo-kit-wallet` | Official template (track requirement); MWA connect/sign/send pre-wired; Uniwind (Tailwind-style) styling |
| Wallet | **Mobile Wallet Adapter** via `@wallet-ui/react-native-kit` (from the template) | Required: connect + sign through MWA / Seeker Connect |
| Phone usage | **Our own Expo native module in Kotlin** (`modules/usage-stats`) wrapping Android `UsageStatsManager` | Existing RN libraries are 2022–23 and unmaintained; ours is ~100 lines |
| Local storage | `expo-sqlite` | Store usage snapshots, trades cache, pledges |
| Background | `expo-background-task` (WorkManager under the hood) | Periodic tilt check, ~15 min minimum on Android |
| Notifications | `expo-notifications` (local notifications only) | No push server needed: the phone decides and notifies itself |
| Charts | `react-native-svg` (+ a light chart lib, decide in Phase 2) | Hour-of-day bars, tilt gauge |
| Share image | `react-native-view-shot` + Android share sheet | Weekly report card |
| Solana | **`@solana/kit`** + **`@solana-program/memo`** (both already in the template) | Pledge recorded on mainnet, costs ~0.000005 SOL |
| Seeker extras | `@solana-mobile/skr-genesis-token`, `@solana-mobile/skr-domain` (in the template) | Seeker Genesis Token badge, .skr names (nice-to-have) |
| Backend | **Next.js 16 API routes** (this repo's root) on **Vercel** | Already set up; reuse `lib/coingecko.ts` |
| Market data | **CoinGecko Pro API** (Analyst key) via `@coingecko/coingecko-typescript` or plain fetch | Trades, PnL, token data |
| RPC | Helius (backend, secret) + public or restricted key in app for sending the pledge | |
| APK | `eas build --local` or Gradle release build → **GitHub Release** | Track requires an installable APK linked in README |

## Folder layout
```
/                      Next.js backend (Vercel)
  app/api/trades/      GET wallet trades + PnL per sell
  app/api/tokens/      GET token names, images, prices (batch)
  app/api/pnl/         GET CoinGecko wallet PnL summary (cross-check)
  lib/coingecko.ts     ALL CoinGecko calls live here
  lib/pnl.ts           Average-cost PnL per sell (shared logic, unit-tested)
  config/              thresholds
/mobile                Expo app (from the Solana Mobile template)
  app/                 screens (Expo Router)
  modules/usage-stats/ Kotlin native module
  src/insights/        insights engine (pure TypeScript, unit-tested)
  src/tilt/            tilt score + background task
  src/solana/          MWA helpers, pledge memo
  src/db/              SQLite
/archive/lossmint      old idea, ignore
```
The parked Lossmint UI and scan route get deleted in Phase 0 (with your OK). `lib/coingecko.ts` is kept and trimmed.

## CoinGecko endpoints we use
Base `https://pro-api.coingecko.com/api/v3`, header `x-cg-pro-api-key`, network `solana`.

| Need | Endpoint | Notes |
|---|---|---|
| **Every swap the wallet made, with time** | `GET /onchain/networks/solana/wallets/{address}/trades` | ✅ **Tested 8 Dec:** 100 trades/page + `next_cursor`, each with `block_timestamp`, `kind` (buy/sell), tokens, amounts, `price_*_in_usd`, `volume_in_usd`, `is_anomalous`. Supports `from`/`to`/`token`. This is the core endpoint. |
| PnL totals (cross-check) | `GET /onchain/wallets/{address}/pnl?networks=solana` | realized/unrealized per token; used to sanity-check our per-sell PnL |
| Current holdings | `GET /onchain/wallets/{address}/balances?networks=solana` | for unrealized PnL on open bags |
| Token names, images, prices | `GET /onchain/networks/solana/tokens/multi/{addresses}` | up to 50 per call |
| Transfers (maybe) | `GET /onchain/networks/solana/wallets/{address}/transfers` | spot deposits/withdrawals that aren't trades |

**Cost control:** cache trades per wallet for 5 min, token data for 1 hour; cap history at ~2,000 trades; every call costs a credit, even failed ones.

## Backend API (what the app calls)
| Route | Returns |
|---|---|
| `GET /api/trades?wallet=…&days=90` | `{ trades: [{ time, kind, token, tokenSymbol, usd, priceUsd, pnlUsd? }], summary, source: "CoinGecko" }` |
| `GET /api/tokens?addresses=a,b,c` | names, symbols, images, current prices |
| `GET /api/pnl?wallet=…` | CoinGecko totals for cross-check |
Validation: wallet must be a valid base58 Solana address. Rate limit per IP. No logs of wallet addresses beyond what Vercel keeps by default.

## PnL per sell (lib/pnl.ts)
- Walk trades oldest → newest per token. Buys add to position at their USD cost; sells realise `sell_usd − avg_cost × amount_sold`.
- Tokens bought before the history window: mark PnL as "unknown" (never guess).
- Trades flagged `is_anomalous` are excluded and counted separately.
- Unit tests with hand-checked examples.

## Phone-usage module (modules/usage-stats, Kotlin)
- `hasPermission()`, `openSettings()` → `Settings.ACTION_USAGE_ACCESS_SETTINGS`
- `getEvents(from, to)` → foreground/background events per app (`UsageStatsManager.queryEvents`) → turned into sessions `{ app, start, end }`
- `getDailyTotals(from, to)` → `queryUsageStats(INTERVAL_DAILY, …)`
- `getInstalledApps(candidates)` → which known trading/social apps are installed
- Manifest: `PACKAGE_USAGE_STATS` (special permission, user grants in settings). Note: apps with this permission need a justification on Google Play; the Solana dApp Store is fine.
- **Go/no-go test in Phase 1:** how many days of events does the phone return on first install?

## Insights engine (mobile/src/insights, pure TypeScript)
Input: trades (with PnL) + usage sessions + daily totals + timezone. Output: list of insight cards `{ id, title, numbers, sampleSize, confidence }`. No React inside, so it's unit-testable and reusable. Thresholds (min sample, revenge window, late-night hours) live in one config file.

## Tilt score + background task (mobile/src/tilt)
Every ~15 min: fetch the latest trades (from the backend, small `from=` window), read the last 60 min of usage, compute 0–100 from:
recent realised losses · buys within 15 min of a loss · local time 00–05 · minutes in trading/social apps in the last hour.
Above the threshold → local notification (max 1 per hour, quiet if the user muted it).

## Pledge on Solana (mobile/src/solana)
- User picks a rule → app builds a transaction with one **Memo** instruction, e.g. `tilt:pledge:v1:no-trades:01-06:7d:<start-unix>` → user signs and sends via MWA → we store the signature and show an explorer link.
- At the end, the app checks the wallet's real trades against the rule and offers a second memo `tilt:result:v1:<pledge-sig>:kept`.
- Mainnet. Fee ~0.000005 SOL. No program to write or audit.

## What judges must be able to do (from README)
1. Install the APK from the GitHub Release
2. Connect + sign with a wallet (Fake Wallet, Phantom or Seeker)
3. See insights for their wallet, or tap "Try a sample wallet"
4. Grant usage access and see their phone-usage numbers
5. Sign a pledge and open it on an explorer
