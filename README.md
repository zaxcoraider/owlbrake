<p align="center">
  <img src="brand/owlbrake-readme-header.png" alt="Owlbrake" width="100%">
</p>

# Owlbrake

### See which trading habits cost you money, and get a warning before the next one.

An Android app for Solana memecoin traders. It matches **your real trades** with **how you use your phone**.

**[▶ Watch the demo (2:30)](https://youtu.be/_ZVyM-pT2do)** · **[⬇ Download the APK](https://github.com/zaxcoraider/owlbrake/releases/latest/download/owlbrake.apk)** · **[🦉 owlbrake.app](https://owlbrake.app)** · **[Try it in 60 seconds](#try-it-in-60-seconds-no-wallet-needed)**

> **One real trader, 90 days: a −$1,084 loss would have been −$321.**
> Owlbrake found 725 habit-driven trades that lost **$764**, out of 2,910 trades read through CoinGecko.
> <sub>A busy public wallet, measured 10 Dec 2026. It's the labelled sample in the app. Figures are rounded.</sub>

| Your risk right now | What your habits cost | A promise on Solana | Your week in one image |
|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/home.png" width="200" alt="Home screen with the tilt score gauge"> | <img src="docs/screenshots/insights.png" width="200" alt="Insights screen showing $764 the sample trader would have kept"> | <img src="docs/screenshots/pledge.png" width="200" alt="Pledge screen with 7-day rules to sign"> | <img src="docs/screenshots/report.png" width="200" alt="Weekly report card with profit and loss and best and worst hours"> |

## What it does

- **Shows the cost of each habit in dollars:** late-night trades, revenge buys, tiny tokens, and scrolling before you buy.
- **Warns you when you're trading badly.** A tilt score from 0 to 100 sends one calm notification with the reasons.
- **Checks a token and you together.** Scan or paste a token to see its risks next to your own record on similar ones.
- **Helps you keep a promise.** Sign a 7-day rule on Solana, and your real trades show whether you kept it.

## Try it in 60 seconds, no wallet needed

1. Install the **[APK](https://github.com/zaxcoraider/owlbrake/releases/latest/download/owlbrake.apk)** on an Android phone and open it.
2. On the first screen, tap **Just look around (sample wallet)**, then **Skip for now (trades only)**.
3. Open **Insights** to see what that trader's habits cost.
4. On **Home**, tap **Preview a warning**.

**Want to test signing?** Connect Solflare or the Solana Mobile Fake Wallet, open **Pledge** and sign a rule. The app starts on devnet and **Owlbrake pays the fee**, so 0 SOL is fine.

## How CoinGecko API is used

**Every dollar figure in Owlbrake comes from CoinGecko data.** Without it, there is no app.

| CoinGecko data | What it gives you |
|---|---|
| **Wallet trades** | 90 days of swaps, which we turn into profit or loss on each sell |
| **Token prices and liquidity** | The "tiny tokens" habit |
| **Token info and top pools** | Trust score, honeypot flag, mint and freeze rights, top holders and pool age |
| **Wallet PnL** | A cross-check: our numbers matched to the cent on a test wallet |

The API key stays on our server and is never in the APK. Code: [`lib/coingecko.ts`](lib/coingecko.ts)

## How Solana and Solana Mobile are used

- **Mobile Wallet Adapter** connects your wallet and signs. Owlbrake **never moves your funds**.
- **Pledges are Solana transactions**, so a promise can't be quietly deleted. Friends can sign as witnesses.
- **Seeker extras:** your `.skr` name, and a badge if you hold the Seeker Genesis Token.
- **It has to be a phone app.** Our own Kotlin module reads Android's app-usage history, which iOS doesn't allow.

## How it works

1. **Read:** CoinGecko supplies your trades. Android supplies which chosen apps you opened, and when.
2. **Match:** your phone compares the two, for example "bought within 15 minutes of a losing sell".
3. **Show:** each habit gets a dollar cost and a sample size. Too few trades means no claim.
4. **Brake:** a background check runs about every 15 minutes and warns you when the risk is high.
5. **Commit:** you sign a rule, and Owlbrake checks it against your next trades.

**🔒 Your phone-usage data never leaves your phone.** The server only gets public addresses, such as your wallet's, and never sees your messages.

## Honest limits

- Tested on a real Android phone with Solflare. **Not tested on a Seeker yet.**
- Phone-habit insights need a few days of use. Trade insights work straight away.
- Insights show patterns in past trades. They are not financial advice.

## Run it yourself

You need Node 20+, Android Studio and a CoinGecko API key.

```bash
# Backend (optional: the app uses the live one by default)
npm install && cp .env.example .env.local   # add COINGECKO_API_KEY
npm run dev

# Android app, in a second terminal
cd mobile && npm install && npm run android
```

Tests: run `npm test` in the main folder and in `mobile/` (56 in total).

**More detail:** [every feature, endpoint, architecture and full limits](docs/DETAILS.md)

---

<p align="center"><sub>Data by <a href="https://www.coingecko.com/en/api">CoinGecko API</a> · Built solo for the Long Tail hackathon, December 2026</sub></p>
