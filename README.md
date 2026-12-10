<p align="center">
  <img src="brand/owlbrake-readme-header.png" alt="Owlbrake" width="100%" />
</p>

# Owlbrake

**Your phone knows when you trade badly. Owlbrake tells you.**

Owlbrake is an Android app for Solana memecoin traders. It connects **how you use your phone** (late nights, hours in Telegram and X) with **how you actually trade** (your real swaps and profit/loss, from the CoinGecko API). It shows the habits that cost you money, warns you when you are tilting, and lets you sign a cooldown promise on Solana that is checked against your real trades.

Built for **Long Tail: a CoinGecko API Hackathon on Solana**, **Solana Mobile / Seeker track**.

**[⬇ Download the APK](https://github.com/zaxcoraider/owlbrake/releases/latest/download/owlbrake.apk)** · Website: https://owlbrake.app

| Home: live tilt score | Insights from real trades | Pledge signed on Solana | Weekly report card |
|---|---|---|---|
| <img src="docs/screenshots/home.png" width="200" /> | <img src="docs/screenshots/insights.png" width="200" /> | <img src="docs/screenshots/pledge.png" width="200" /> | <img src="docs/screenshots/report.png" width="200" /> |

---

## Why

Memecoin traders mostly don't lose money on bad coins. They lose it in **bad states**: at 2 am, right after a loss, after three hours of scrolling Telegram calls. Everyone suspects this about themselves, but nobody has the numbers.

Trading journals only see trades. Screen-time apps only see the phone. **Owlbrake puts the two together**, and that only works on Android: it is the only phone OS that lets an app read app-usage history. It is built for phone-first traders, exactly the people who own a Seeker.

## What it does

1. **Connect your wallet** with Mobile Wallet Adapter (Seeker Seed Vault, Phantom, Solflare…). No account and no email.
2. **Insights from your real trades** (last 90 days, from CoinGecko). Each card compares a group of trades with the rest and shows the sample size:
   - Late-night trades vs the rest of the day
   - **Revenge buys**: buying again within 15 minutes of a losing sell
   - Your busiest trading days vs calmer days
   - Quick flips vs longer holds
   - **Tiny tokens**: sells of tokens whose pool now holds under $50k (CoinGecko liquidity) vs bigger tokens
   - With phone data: **scrolling Telegram/X/Discord before a buy**, **jumping from Telegram straight into a wallet**, **doom-scroll days** vs that day's profit/loss
   - **Money you'd have kept**, at the top: the trades behind your costly habits, added up once each. On the sample wallet: 725 trades lost $764, so the result would be −$321 instead of −$1,084. If those trades made money overall, the card doesn't appear.
3. **Live tilt score (0–100)**, checked in the background every ~15 minutes. It adds up warning signs from the last couple of hours: recent losses, revenge buys, a burst of buys, minutes in chat apps, and being active late at night. At 70+ you get a notification (at most 1 an hour) with the reasons in plain words.
4. **Cooldown pledge on Solana.** Pick a rule (no trading after midnight / no revenge buys / max 20 trades a day) for 7 days. You sign it in your wallet and it is written on Solana as a memo. The app checks your real trades against it and shows "kept so far" or "broken". When it ends, you sign the result, which builds a streak.
   **Witnesses:** tap "Ask a friend to witness" to share a link (`owlbrake.app/w/<pledge>`). Your friend opens it, signs once with their own wallet (Phantom, Solflare or a desktop extension; free on devnet), and their wallet shows on your pledge. They don't need the app.
5. **Weekly report card** as a shareable image: profit/loss, best and worst hours, cost of revenge buys, chat-app time. It shows totals only, never your address.
6. **Seeker extras:** shows your `.skr` name and a ◆ SEEKER badge if your wallet holds the Seeker Genesis Token.

**Privacy:** phone-usage data **never leaves the phone**. All insights that use it are computed on the device. The backend only ever sees a public wallet address. Owlbrake never moves your funds: the app only asks you to sign memos (your pledge and its result). A friend who witnesses signs a memo too, in their own wallet, plus a 0-SOL transfer that only carries a search tag (see below).

## Try it in 2 minutes (for judges)

1. Download and install the **[APK](https://github.com/zaxcoraider/owlbrake/releases/latest/download/owlbrake.apk)** (allow "install unknown apps" for your browser).
2. Open Owlbrake and **connect a wallet** (Phantom, Solflare, Seeker or the Solana Mobile Fake Wallet).
3. No memecoin trades in your wallet? On **Insights**, tap **"Try sample"**. It loads a real, busy public trader's wallet (clearly labelled as a sample).
4. Tap **Allow Usage access** to add phone-habit insights. Android keeps only some history, so these get richer every day the app is installed.
5. On **Pledge**, pick a rule and sign. **On devnet the network fee is paid by Owlbrake**, so a wallet with 0 SOL works. Tap "See your pledge on Solana" to open it in the explorer.
6. On **Home**, tap **Preview warning** to see what a tilt notification looks like.
7. On your active pledge, tap **Ask a friend to witness** and open the link on another device with a wallet.

The app starts on **devnet** so you can try it for free. Switch to **mainnet** in Settings → Cluster (the fee is about 0.000005 SOL, paid by you).

## How CoinGecko API is used

All CoinGecko calls run on our backend (`lib/coingecko.ts`), so **no API key is inside the APK**. Base: `https://pro-api.coingecko.com/api/v3` (Analyst plan).

| Endpoint | What we use it for |
|---|---|
| `GET /onchain/networks/solana/wallets/{address}/trades` | **The core.** Every swap the wallet made, with time, tokens, amounts and USD prices. Paged with a cursor, fetched in 30-day windows (the API's max), up to 3,600 trades. |
| `GET /onchain/networks/solana/tokens/multi/{addresses}` | Names, symbols, images, prices and **pool liquidity (USD)** of the most-traded tokens (50 per call, up to 150). Liquidity drives the **tiny-token insight**: long-tail tokens under $50k vs the rest. |
| `GET /onchain/wallets/{address}/pnl?networks=solana` | Cross-check: our own profit/loss per sell (average cost, `lib/pnl.ts`) matched CoinGecko's per-token PnL to the cent on a test wallet. |

From the raw trades, the backend works out **profit/loss on every sell** (average buy cost per token; tokens bought before the window are marked "unknown cost", never guessed). The app then builds the insights, the tilt score, the pledge checks and the report card from this. **Every number in the app comes from CoinGecko data.** "Data by CoinGecko API" is shown on every screen that shows market data.

Lessons learned: the `kind` (buy/sell) field describes the **pool's** side, not the wallet's, so we work out direction from what the wallet gave and got. Every call costs a credit, so trades are cached.

## How Solana (and Solana Mobile) is used

- **Mobile Wallet Adapter** (`@wallet-ui/react-native-kit`, from the official Solana Mobile Expo template): connect and sign. Works with Seeker Seed Vault, Phantom and Solflare.
- **Pledges are Solana transactions.** A Memo instruction carries the promise, e.g. `owlbrake:pledge:v1:no-night:7d:1765280000:tz+330`. When the pledge ends, a second memo records the result (`owlbrake:result:v1:<pledge>:kept`). It is public and can't be edited later: a promise you can't quietly delete.
- **Sponsored fees (devnet):** `POST /api/sponsor-pledge` builds the memo transaction with Owlbrake's devnet wallet as the **fee payer**. The user's wallet only adds its signature. Only Owlbrake memo formats are accepted, with per-IP and per-wallet limits (6 an hour). If the sponsor is unavailable, the app falls back to the user paying.
- **Pledge witnesses (Solana Action + own page):** a friend's witness transaction holds a Memo (`owlbrake:witness:v1:<pledge>`) signed by them and a 0-SOL transfer that carries a **reference key** made from the pledge signature (sha256, nobody holds its key). The app then finds every witness of one pledge with a single `getSignaturesForAddress` call (`GET /api/witnesses`). The transaction comes from a standard **Solana Action** (`/api/actions/witness`, with `actions.json`), so Blink clients can show it. Because dial.to was down during the hackathon, friends use our own page `owlbrake.app/w/<pledge>`, which opens in Phantom or Solflare's in-app browser. On devnet Owlbrake pays the fee. `/api/witness-send` only relays Owlbrake witness transactions.
- **On-chain trade data:** the wallet's Solana swaps (through CoinGecko) are the source for every insight and pledge check.
- **Seeker:** `.skr` name (`@solana-mobile/skr-domain`) and Seeker Genesis Token check (`@solana-mobile/skr-genesis-token`), read from mainnet.
- **The app is native.** The witness page is a small companion website for friends who don't have Owlbrake. It is not the app, and nothing in the app is a web view.
- **Android-only by design:** phone-usage data comes from our own small Kotlin Expo module (`mobile/modules/usage-stats`) wrapping Android's `UsageStatsManager`. iOS doesn't allow this.

## How it's built

```
 ANDROID PHONE (Expo / React Native)                   BACKEND (Next.js on Vercel)        OUTSIDE
 ┌──────────────────────────────────────┐   /api/...   ┌────────────────────────────┐ key ┌───────────┐
 │ Wallet: Mobile Wallet Adapter        │ ───────────▶ │ /api/trades: trades + PnL  │ ──▶ │ CoinGecko │
 │ Usage module (Kotlin, stays on phone)│ ◀─────────── │ /api/sponsor-pledge (fees) │ ◀── │ API       │
 │ Insights + tilt score (TypeScript)   │              │ cache + rate limit         │     └───────────┘
 │ Background check every ~15 min       │              └────────────────────────────┘
 │ Local notifications                  │ ── signed pledge memo ───────────────────────▶ Solana
 └──────────────────────────────────────┘
```

| Folder | What's inside |
|---|---|
| `app/api/trades` | Wallet trades + profit/loss per sell + token info |
| `app/api/sponsor-pledge` | Fee-paid (sponsored) pledge transactions on devnet |
| `app/api/actions/witness`, `app/actions.json` | Solana Action: the witness transaction (Blink-compatible) |
| `app/api/witnesses`, `app/api/witness-send` | List a pledge's witnesses; send a signed witness transaction |
| `app/w/[sig]` | The witness page friends open (`owlbrake.app/w/<pledge>`) |
| `lib/` | `coingecko.ts` (all CoinGecko calls), `pnl.ts` (profit/loss), `sponsor.ts`, `witness.ts` + `witness-chain.ts` (witness notes, reference key, chain reads), `guard.ts` (validation, rate limits) |
| `mobile/src/features/insights` | Insight cards and the weekly report card |
| `mobile/src/features/tilt` | Tilt score + background task + notifications |
| `mobile/src/features/pledge` | Pledge rules, memo, checks against real trades |
| `mobile/modules/usage-stats` | Kotlin module for Android app-usage data |

## Run it yourself

You need Node 20+, Android Studio (SDK + an emulator, or a phone with USB debugging), and a CoinGecko API key.

**1. Backend**
```bash
npm install
cp .env.example .env.local     # add COINGECKO_API_KEY (SPONSOR_SECRET_KEY is optional)
npm run dev                    # http://localhost:3000
npm test                       # profit/loss, sponsor and witness tests
```
`.env.example` explains each variable. `SPONSOR_SECRET_KEY` is a **devnet-only** keypair (a JSON array of 64 numbers) that pays pledge fees. Leave it empty and users pay their own fee.

**2. Android app**
```bash
cd mobile
npm install
cp .env.example .env.local     # optional: EXPO_PUBLIC_API_URL=http://10.0.2.2:3000 to use your local backend from the emulator
npm run android                # builds and installs a development build
npm test                       # insights, tilt score, pledge and usage tests
```
By default the app talks to the live backend at https://owlbrake.vercel.app, so the backend step is optional.

**Release APK:** `cd mobile && npx expo prebuild -p android && cd android && ./gradlew assembleRelease` → `android/app/build/outputs/apk/release/app-release.apk`. Without a release keystore, the build is signed with the debug key.

**Secrets:** no key is committed and none is inside the APK. `EXPO_PUBLIC_` values are bundled into the app, so never put a secret there.

## Honest limits

- Android keeps only a limited amount of detailed app-usage history, so phone-habit insights need some days of the app being installed. Trade insights work straight away for any wallet.
- Background checks run about every 15 minutes (Android's minimum), not instantly.
- The tiny-token insight uses each token's liquidity **today**, not on the day of the trade. Tokens that died since then show as tiny. Tokens outside the 150 most-traded are left out of that card.
- Witness signing has been tested on Solana devnet with a test wallet through the live server. Signing inside the Phantom and Solflare in-app browsers is still to be tested on a real phone.
- Insights show patterns in **your own** data with sample sizes. They are not financial advice. Anything under 5 trades per group is hidden.

---

Data by [CoinGecko API](https://www.coingecko.com/en/api). Built solo for the Long Tail hackathon, December 2026.
