<p align="center">
  <img src="brand/owlbrake-readme-header.png" alt="Owlbrake: a calm coach for your 2am trades" width="100%">
</p>

<h3 align="center">Memecoin traders rarely lose money on bad coins.<br>They lose it at 2am, right after a loss, three hours deep in Telegram.<br>Owlbrake reads your phone and your real trades, shows you which habits cost you money,<br>and puts on the brakes before the next one.</h3>

<p align="center">
  <a href="https://youtu.be/_ZVyM-pT2do"><img alt="Watch the 2:30 demo" src="https://img.shields.io/badge/▶_Watch-2:30_demo-E0604A?style=for-the-badge&labelColor=0E1116"></a>
  <a href="https://github.com/zaxcoraider/owlbrake/releases/latest/download/owlbrake.apk"><img alt="Download the APK" src="https://img.shields.io/badge/⬇_Download-Android_APK-3FBF9B?style=for-the-badge&labelColor=0E1116"></a>
  <a href="#-try-it-in-2-minutes"><img alt="Try it in 2 minutes" src="https://img.shields.io/badge/▶_Try_it-2_minutes-E8A33D?style=for-the-badge&labelColor=0E1116"></a>
  <a href="https://owlbrake.app"><img alt="Website" src="https://img.shields.io/badge/🦉_Website-owlbrake.app-E9E7E2?style=for-the-badge&labelColor=0E1116"></a>
  <a href="#-your-data-stays-yours"><img alt="Privacy" src="https://img.shields.io/badge/🔒_Privacy-phone_data_never_leaves-9C8CFF?style=for-the-badge&labelColor=0E1116"></a>
</p>

<p align="center">
  <a href="https://youtu.be/_ZVyM-pT2do"><img src="brand/demo-thumbnail.png" alt="Watch the Owlbrake demo on YouTube (2:30)" width="720"></a><br>
  <sub>▶ Watch the 2:30 demo on YouTube</sub>
</p>

<p align="center">
  <img alt="Long Tail hackathon: Seeker track" src="https://img.shields.io/badge/Long_Tail-Seeker_track-E8A33D?style=flat-square&labelColor=0E1116">
  <a href="https://www.coingecko.com/en/api"><img alt="Data by CoinGecko API" src="https://img.shields.io/badge/Data_by-CoinGecko_API-8DC63F?style=flat-square&labelColor=0E1116"></a>
  <img alt="Solana Mobile Wallet Adapter" src="https://img.shields.io/badge/Solana-Mobile_Wallet_Adapter-9C8CFF?style=flat-square&labelColor=0E1116">
  <img alt="Native Android" src="https://img.shields.io/badge/Android-native_(Expo_%2B_Kotlin)-3FBF9B?style=flat-square&labelColor=0E1116">
  <a href="https://github.com/zaxcoraider/owlbrake/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/zaxcoraider/owlbrake?style=flat-square&label=release&labelColor=0E1116&color=E9E7E2"></a>
  <img alt="56 tests passing" src="https://img.shields.io/badge/tests-56_passing-E9E7E2?style=flat-square&labelColor=0E1116">
</p>

<p align="center">
  <a href="#-the-problem">The problem</a> ·
  <a href="#-what-it-does">What it does</a> ·
  <a href="#-your-data-stays-yours">Your data</a> ·
  <a href="#-try-it-in-2-minutes">Try it</a> ·
  <a href="#-how-coingecko-api-is-used">CoinGecko API</a> ·
  <a href="#-how-solana-and-solana-mobile-are-used">Solana</a> ·
  <a href="#%EF%B8%8F-how-it-works">How it works</a> ·
  <a href="#-run-it-yourself">Run it</a> ·
  <a href="#-honest-limits">Limits</a>
</p>

<table>
  <tr>
    <td width="25%"><img src="docs/screenshots/home.png" alt="Home: tilt score gauge with today's trades and time in chat apps"></td>
    <td width="25%"><img src="docs/screenshots/insights.png" alt="Insights: money you'd have kept, +$764, and a tiny-token card from CoinGecko liquidity"></td>
    <td width="25%"><img src="docs/screenshots/pledge.png" alt="Pledge: pick a 7-day rule and sign it on Solana"></td>
    <td width="25%"><img src="docs/screenshots/report.png" alt="Weekly report card: profit and loss, best and worst hours"></td>
  </tr>
  <tr>
    <td><sub><b>Tilt score.</b> How risky right now is, from your last few hours of trades and scrolling.</sub></td>
    <td><sub><b>Insights.</b> The habits that cost you, in dollars, from 90 days of real trades.</sub></td>
    <td><sub><b>Pledge.</b> A 7-day promise, signed on Solana and checked against your trades.</sub></td>
    <td><sub><b>Report card.</b> Your week on one shareable image, with no address on it.</sub></td>
  </tr>
</table>

---

**Owlbrake** is an Android app for Solana memecoin traders. It puts two things side by side that have never met: **how you use your phone** (late nights, hours in Telegram and X, jumping from a chat straight into a wallet) and **how you actually trade** (every swap and its profit or loss, from the CoinGecko API). Out of that it shows you, in plain words and real dollars, which habits are costing you. It warns you when you're tilting, and it lets you make a promise on Solana that your own trades will keep you honest about.

| 🔍 **See what costs you** | 🦉 **A brake when you tilt** | 🤝 **A promise you can't quietly drop** |
|:---|:---|:---|
| Late-night trades, revenge buys, busy days, quick flips, tiny tokens and doom-scrolling, each compared with the rest of your trades, with sample sizes. Topped by one number: the money you'd have kept. | A tilt score from 0 to 100, checked in the background about every 15 minutes. When the warning signs stack up, you get one calm notification saying why. | Pick a 7-day rule and sign it on Solana. Owlbrake checks it against your real trades, and friends can sign as your witnesses. |

<table>
  <tr>
    <td align="center" width="25%"><h3>+$764</h3><sub>money the sample trader<br>would have kept</sub></td>
    <td align="center" width="25%"><h3>2,910</h3><sub>real trades read through<br>CoinGecko for that wallet</sub></td>
    <td align="center" width="25%"><h3>0 bytes</h3><sub>of phone-usage data<br>ever sent off the phone</sub></td>
    <td align="center" width="25%"><h3>$0</h3><sub>to try it: on devnet<br>Owlbrake pays the fees</sub></td>
  </tr>
</table>
<p align="center"><sub>Sample wallet: a real, busy public trader, last 90 days, measured 10 Dec 2026. It is labelled as a sample in the app.</sub></p>

## 🧩 The problem

Ask any memecoin trader where their money went and they'll name coins. Look at the timestamps and a different story shows up: the losses cluster **after midnight**, **minutes after a losing sell**, and **after long stretches in Telegram call groups**. The trader is the same person, but the state they trade in is not.

Everyone half-suspects this about themselves. Nobody has the numbers, because the evidence lives in two places that never meet. Trading journals only see trades. Screen-time apps only see the phone.

**Owlbrake joins the two.** That only works on Android, the one phone OS that lets an app read app-usage history. Owlbrake is built for phone-first traders, exactly the people who carry a Seeker.

## ✨ What it does

1. **Connect your wallet** with Mobile Wallet Adapter, the Solana Mobile standard. Tested with Solflare and the Solana Mobile Fake Wallet. No account, no email.
2. **Insights from your real trades.** Owlbrake reads 90 days of trades from CoinGecko. Each card compares one group of trades with the rest, shows the sample size, and stays hidden below 5 trades a side.
   - **Money you'd have kept.** The trades behind your costly habits, each counted once. On the sample wallet: *725 trades lost $764; skip them and the result is −$321 instead of −$1,084.*
   - **Revenge buys**, meaning a buy within 15 minutes of a losing sell, plus late-night trades, your busiest days and quick flips.
   - **Tiny tokens:** sells of tokens whose pool now holds under $50k, from CoinGecko liquidity, against bigger tokens.
   - With phone data: **scrolling before a buy**, **buying straight from a chat**, and **doom-scroll days** against that day's profit or loss.
3. **Check before you buy** *(new in v0.1.7; QR scan in v0.1.8)*. **Scan a token QR code with the camera** (a plain address, a Solana Pay link or a token page link) or paste an address or a pump.fun / GeckoTerminal / DEX link. Owlbrake puts two things side by side:
   - **The token**, from CoinGecko: GeckoTerminal trust score, honeypot flag, whether the creator can still mint or freeze, pool liquidity and age, how much the top 10 wallets hold, the creator's share, a bonding curve that hasn't finished, and a spike in the last hour.
   - **You, right now**: your tilt score and its top reason, the hour, and your own 90-day record on tokens like this one (*"On tiny tokens like this you average −$25 a trade vs +$3 on bigger ones"*).
   - The verdict is *Hit the brakes*, *Slow down* or *No red flags right now*, with **Wait 30 min and remind me**, which sets a reminder notification. It never says "buy".
4. **A live tilt score.** Recent losses, revenge buys, bursts of buying, time in chat apps and late hours add up to a score from 0 to 100. At 70 or more you get a notification, at most once an hour, with the reasons in plain words.
5. **A cooldown pledge on Solana.** Choose a rule for 7 days: no trading after midnight, no revenge buys, or at most 20 trades a day. You sign it, it's written on Solana, and Owlbrake checks your trades against it. When it ends you sign the result, kept or broken, and kept pledges build a streak.
6. **Witnesses.** Tap *Ask a friend to witness* and share a link. Your friend signs once with their own wallet, for free on devnet, and appears on your pledge. They don't need the app.
7. **A weekly report card** as an image you can share: profit and loss, best and worst hours, the cost of revenge buys. Totals only, never your address.
8. **Seeker extras.** Your `.skr` name, and a ◆ SEEKER badge if your wallet holds the Seeker Genesis Token.
9. **Updates inside the app.** Settings → App updates installs new versions over the old one. Your data is kept.

## 🔒 Your data stays yours

Owlbrake asks for one sensitive thing: Android's **Usage access**. It's worth explaining exactly what that means.

**What Owlbrake reads.** It reads the moments a short, fixed list of apps opens and closes: Telegram, X, Discord, your Solana wallets, Binance and two browsers. It also reads when the screen turns on and off. That's all. It never sees what you read, type or watch, never sees who you talk to, and never reads messages, notifications, contacts, photos or your location. Android doesn't give that to Usage access, and Owlbrake wouldn't want it.

**Where it goes.** Nowhere. Owlbrake asks Android for this data when it needs it, works out every insight on your phone, and keeps only small results (your settings, your last tilt score) in the app's own storage. It is never uploaded. Owlbrake has no account, no email sign-up and no analytics or tracking code.

**What the server sees.** Only your **public wallet address**, which is already public on Solana, used to fetch your trades from CoinGecko. The CoinGecko key lives on the server, never in the app.

**You stay in control.**
- Usage access is Android's own switch. Turn it off at any time in Settings, and Owlbrake keeps working on trades alone.
- Choose which apps count as scrolling in Settings.
- *Delete everything on this phone* wipes Owlbrake's data in one tap.
- Owlbrake **never moves your funds**. The only things it asks you to sign are short notes: your pledge and its result.

**Don't take our word for it.** The code is open. Phone data is read by [one small Kotlin file](mobile/modules/usage-stats), and the app makes only four kinds of network call: trades, pledge fees, witnesses and the update check.

## ▶ Try it in 2 minutes

1. Install the **[APK](https://github.com/zaxcoraider/owlbrake/releases/latest/download/owlbrake.apk)** (allow "install unknown apps" for your browser).
2. Open Owlbrake and **connect a wallet** that supports Mobile Wallet Adapter. We tested Solflare and the Solana Mobile Fake Wallet.
3. No memecoin trades of your own? On **Insights**, tap **Try sample** to load a real, busy public trader, clearly labelled.
4. Tap **Allow Usage access** for the phone-habit cards. Android keeps only some history, so these get richer each day the app is installed.
   *Switch greyed out ("Restricted setting")?* Android 13+ does this for apps installed outside the Play Store. Open **App info → ⋮ → Allow restricted settings**, then try again. The app shows the same tip.
5. On **Pledge**, pick a rule and sign. **On devnet Owlbrake pays the fee**, so a wallet with 0 SOL works.
6. On your active pledge, tap **Ask a friend to witness** and open the link on another device that has a wallet.
7. On **Home**, tap **Preview a warning** to see a tilt notification.

The app starts on **devnet**, so trying it is free. Switch to **mainnet** in Settings → Network for pledges (the fee is about 0.000005 SOL, paid by you).

## 🦎 How CoinGecko API is used

CoinGecko data is the money side of Owlbrake: every dollar figure in the app comes from it. All calls run on our backend ([`lib/coingecko.ts`](lib/coingecko.ts)), so **no API key is inside the APK**. Base URL: `https://pro-api.coingecko.com/api/v3` (Analyst plan).

| Endpoint | What it powers |
|---|---|
| `GET /onchain/networks/solana/wallets/{address}/trades` | **The core.** Every swap the wallet made, with time, tokens, amounts and USD values. Paged with a cursor in 30-day windows (the API's maximum), up to 3,600 trades. |
| `GET /onchain/networks/solana/tokens/multi/{addresses}` | Names, symbols, images, prices and **pool liquidity** of the most-traded tokens (50 per call, up to 150). Liquidity drives the **tiny-token insight**, about long-tail tokens with under $50k in their pool. |
| `GET /onchain/networks/solana/tokens/{address}/info` | **Check before you buy.** GeckoTerminal trust score, honeypot flag, mint and freeze authority, holder count, top-10 holder share, creator share, launchpad status. |
| `GET /onchain/networks/solana/tokens/{address}?include=top_pools` | **Check before you buy.** Price, liquidity, 24h volume, and from the top pool: its age, 1h/24h price change, buys vs sells this hour. |
| `GET /onchain/networks/solana/pools/{address}` | Lets people paste a pool link (GeckoTerminal, DEX screeners): the pool is resolved to its base token. |
| `GET /onchain/wallets/{address}/pnl?networks=solana` | A cross-check. Our own profit/loss per sell ([`lib/pnl.ts`](lib/pnl.ts), average cost) matched CoinGecko's per-token PnL to the cent on a test wallet. |

From the raw trades, the backend works out **profit or loss on every sell**. Tokens bought before the window are marked "unknown cost", never guessed. Insights, the tilt score, pledge checks and the report card are all built from that. *Data by CoinGecko API* is shown on every screen with market data.

*Lesson learned:* the trades endpoint's `kind` (buy/sell) describes the **pool's** side, not the wallet's, so Owlbrake works out direction from what the wallet gave and got.

## ◎ How Solana and Solana Mobile are used

- **Mobile Wallet Adapter** (`@wallet-ui/react-native-kit`, from the official Solana Mobile Expo template) to connect and sign. Tested with Solflare on a real Android phone and with the Solana Mobile Fake Wallet. Seed Vault and Phantom use the same standard, but we haven't tested them.
- **Pledges are Solana transactions.** A Memo carries the promise, for example `owlbrake:pledge:v1:no-night:7d:1765280000:tz+330`, and a second memo records the result. It is public and permanent: a promise you can't quietly delete.
- **Sponsored fees on devnet.** [`/api/sponsor-pledge`](app/api/sponsor-pledge/route.ts) builds the memo transaction with Owlbrake's devnet wallet as **fee payer**. Your wallet only adds its signature. It accepts only Owlbrake's own note formats, with per-IP and per-wallet limits.
- **Witnesses: a Solana Action plus a reference key.** A witness signs a Memo (`owlbrake:witness:v1:<pledge>`) and a 0-SOL transfer that carries a **reference key** derived from the pledge signature (sha256; nobody holds its key). The app finds every witness of a pledge with one `getSignaturesForAddress` call.
  - The transaction is a standard **Solana Action** ([`/api/actions/witness`](app/api/actions/witness/route.ts) with `actions.json`), so Blink clients can show it.
  - dial.to was down during the hackathon, so friends use Owlbrake's own page, `owlbrake.app/w/<pledge>`, which opens in Phantom's or Solflare's in-app browser.
- **Seeker.** The `.skr` name (`@solana-mobile/skr-domain`) and the Seeker Genesis Token check (`@solana-mobile/skr-genesis-token`). Not tested on a Seeker yet: we don't have one.
- **Native, and Android-only by design.** Phone data comes from our own Kotlin Expo module wrapping `UsageStatsManager`, which iOS doesn't allow. The app has no web views. The witness page is only a small companion website for friends without the app.

**Ready for the Solana dApp Store:** release-signed APK (not the debug key), `versionCode`/`versionName` managed in `app.json`, privacy policy at [owlbrake.app/privacy](https://owlbrake.app/privacy), and the full listing (text, icon, banner, 4 screenshots, permission reasons) in [`dapp-store/`](dapp-store/README.md). Not submitted yet: registering a publisher needs the owner's own mainnet wallet.

## ⚙️ How it works

```mermaid
flowchart LR
  subgraph Phone["📱 Android phone · Expo + Kotlin"]
    U["Usage module<br/>(stays on the phone)"] --> E["Insights + tilt score<br/>(computed on device)"]
    W["Mobile Wallet Adapter"]
    BG["Background check<br/>every ~15 min"] --> N["Notification"]
  end
  subgraph Server["☁️ Backend · Next.js on Vercel"]
    T["/api/trades<br/>trades + profit/loss"]
    K["/api/token-check<br/>token risk flags"]
    S["/api/sponsor-pledge"]
    A["/api/actions/witness<br/>/api/witnesses"]
  end
  E -- "public wallet address" --> T
  T -- "API key, server only" --> CG["🦎 CoinGecko API"]
  E -- "token address" --> K --> CG
  W -- "signed pledge memo" --> SOL["◎ Solana"]
  S --> SOL
  F["👥 Friend's wallet<br/>owlbrake.app/w/…"] --> A --> SOL
```

| Folder | What's inside |
|---|---|
| `mobile/src/features/insights` | Insight engine, insight cards, the weekly report card |
| `mobile/src/features/check` | Check before you buy: the screen, the QR scanner and the verdict that joins token risk with your state |
| `mobile/src/features/tilt` | Tilt score, background task, notifications |
| `mobile/src/features/pledge` | Pledge rules, memos, checks against real trades, witnesses |
| `mobile/modules/usage-stats` | The Kotlin module for Android app-usage data |
| `app/api/trades` · `app/api/token-check` · `app/api/sponsor-pledge` | Trades with profit/loss · token risk flags · sponsored devnet pledges |
| `app/api/actions/witness` · `app/api/witnesses` · `app/api/witness-send` · `app/w/[sig]` | The witness Action, list, relay and page |
| `lib/` | `coingecko.ts` (every CoinGecko call), `pnl.ts`, `token-risk.ts`, `sponsor.ts`, `witness.ts`, `witness-chain.ts`, `guard.ts` (validation, rate limits) |

## 🛠 Run it yourself

You need Node 20+, Android Studio (an emulator, or a phone with USB debugging) and a CoinGecko API key.

**1. Backend**
```bash
npm install
cp .env.example .env.local     # add COINGECKO_API_KEY; the rest is optional
npm run dev                    # http://localhost:3000
npm test                       # profit/loss, sponsor and witness tests (13)
```
`.env.example` explains every variable. `SPONSOR_SECRET_KEY` is a **devnet-only** keypair that pays pledge fees. Leave it empty and users pay their own fee.

**2. Android app**
```bash
cd mobile
npm install
cp .env.example .env.local     # optional: EXPO_PUBLIC_API_URL=http://10.0.2.2:3000 for a local backend
npm run android                # builds and installs a development build
npm test                       # insights, tilt score, pledge and usage tests (43)
```
By default the app talks to the live backend at `https://owlbrake.vercel.app`, so step 1 is optional.

**Release APK:** `cd mobile && npx expo prebuild -p android && cd android && ./gradlew assembleRelease`. Without a release keystore, the build is signed with the debug key.

**Secrets:** no key is committed and none is inside the APK. `EXPO_PUBLIC_` values are bundled into the app, so never put a secret there.

## 📏 Honest limits

- Android keeps a limited amount of detailed usage history, so phone-habit insights need a few days of the app being installed. Trade insights work straight away for any wallet.
- Background checks run about every 15 minutes, Android's minimum, not instantly.
- The tiny-token insight uses each token's liquidity **today**, not on the day of the trade, so tokens that died since show as tiny. Tokens outside the 150 most-traded are left out of that card.
- Mobile Wallet Adapter is tested with Solflare (real Android phone) and the Solana Mobile Fake Wallet. Phantom, Seeker Seed Vault and the Seeker-only features (`.skr` name, Genesis Token) are not tested yet.
- Witness signing is tested on devnet: in Solflare's in-app browser on a real Android phone (the witness was a second wallet of our own), and with a test wallet through the live server. Phantom's in-app browser is not tested yet.
- The QR scanner is tested on a real Android phone (scanned a pump.fun token link from a screen) and on the emulator (permission, preview, close).
- Check before you buy reads CoinGecko's view of the token at that moment. A token that is minutes old may not be indexed yet, and some safety fields (honeypot, holders) can be "unknown" for new tokens; Owlbrake skips unknown fields rather than guessing. A clean check doesn't make a token safe.
- Insights show patterns in **your own** history, with sample sizes. They are not financial advice.

---

<p align="center">
  <img src="brand/owlbrake-icon.png" alt="Owlbrake owl" width="56"><br>
  <sub>Data by <a href="https://www.coingecko.com/en/api">CoinGecko API</a> · Built solo for <b>Long Tail</b>, the CoinGecko API hackathon on Solana, December 2026 · <a href="https://owlbrake.app">owlbrake.app</a></sub>
</p>
