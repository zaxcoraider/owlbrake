# Owlbrake: Product Requirements

> **Name: Owlbrake** (chosen 8 Dec). Checked 8 Dec: no .com/.app registered, not on npm, 0 GitHub repos, not in the hackathon list. X handle: user to check. "Tilt" stays as the word for the feeling/score inside the app.

**One line:** An Android app that connects **how you use your phone** with **how you trade memecoins**, shows the habits that lose you money, and nudges you when you're tilting.

**Track:** Seeker / Solana Mobile (61 entries on 8 Dec, the smallest track) · **Deadline:** 15 Dec 2026, 23:59 UTC · **Aim to submit:** 14 Dec

---

## 1. The problem
Memecoin traders don't mostly lose money on *bad coins*. They lose it in *bad states*: late at night, right after a loss, after hours of doom-scrolling Telegram. Everyone knows this about themselves in theory, but nobody has the numbers.
- Trading journals that detect revenge trades exist (0xA1, Alpha Journey, Trader's Second Brain), but they only see **trades**.
- EmotionLock uses phone Screen Time, but it's iPhone only, for MetaTrader forex, and only blocks apps.
- **Nobody combines Android phone-usage data with Solana wallet trades.** Only Android lets an app read app-usage history (UsageStatsManager), so this product **only makes sense on an Android phone**, which is exactly the Seeker track's test.

## 2. Who it's for
**Main user:** a Solana memecoin trader who trades from their phone (Phantom, Solflare, Backpack, Telegram bots) and suspects they trade worse at night or after losses.
**Seeker angle:** Seeker owners are phone-first Solana traders: the exact user.

## 3. Goals
1. Connect a wallet and see **your own trading habits, with real numbers**, in under a minute.
2. Show at least **3 personal insights** like *"You lose 3x more on trades after midnight (23 trades)."*
3. A **live tilt score** that sends a phone notification when you're in a bad state.
4. A **cooldown pledge** signed with your wallet and recorded on Solana, then checked against your real trades.
5. Real people using it on real phones before 14 Dec (stretch: 10+).

## 4. Not doing (non-goals)
- No trading, no swaps, no holding funds. The app never moves your money.
- No blocking other apps (needs risky Accessibility permissions; maybe later).
- No financial advice. We show patterns in *your own* data, with sample sizes.
- No iPhone version (iOS doesn't allow it).
- Phone-usage data **never leaves the phone**.

## 5. Features

### MVP (must have)
| # | Feature | Details |
|---|---|---|
| F1 | **Connect wallet** | Mobile Wallet Adapter (Seeker Seed Vault, Phantom, Solflare). Sign-in message proves the wallet is yours. Also "look at any wallet" read-only mode. |
| F2 | **Phone-usage access** | Onboarding explains why, then opens Android's "Usage access" setting. We auto-detect installed trading/social apps (Phantom, Solflare, Backpack, Jupiter, Telegram, X, Discord, Binance, etc.); user can edit the list. |
| F3 | **Trade history** | Last 30–90 days of the wallet's swaps from CoinGecko, each with time, token, USD value, and **profit/loss per sell** (worked out from buy prices). Cross-checked with CoinGecko wallet PnL totals. |
| F4 | **Insights** (the heart) | Personal patterns with real numbers and sample sizes. Only shown when there's enough data (min 5 trades per group). See §6. |
| F5 | **Live tilt score (0–100)** | Every ~15 min in the background: recent losses + how fast you're re-buying + time of night + minutes in trading apps right now. High score → phone notification: *"You're tilting. 3 buys in 10 min after a loss, 1:40am. Take 30 min?"* |
| F6 | **Cooldown pledge on Solana** | Pick a rule ("no trades 1am–6am for 7 days" / "no buy within 15 min of a loss"), sign it with your wallet → recorded on Solana mainnet (Memo program). The app checks your real trades against it and shows kept/broken. Signing the result builds a streak. |
| F7 | **Weekly report card** | One screen + a share image: your best/worst hours, revenge-trade cost, screen time vs PnL. |
| F8 | **Attribution + privacy** | "Data by CoinGecko API" wherever market data shows. Clear privacy screen: phone data stays on device, delete-all button. |

### Nice to have (only if MVP is done, in this order)
1. Home-screen widget with the tilt score
2. Seeker Genesis Token check → Seeker badge + Seeker-only leaderboard (judges give bonus points for Seeker-specific features)
3. Sleep proxy (last phone use at night / first in the morning) vs next-day PnL
4. dApp Store-ready build (listing assets, signing): bonus points
5. "Panic button": one-tap move to USDC via Jupiter (only if time; it touches money, so extra care)

## 6. Insights (F4) in detail
Each insight = a group of trades vs the rest, with count, win rate and average PnL. Honest by default: show *n*, never invent, hide anything under the minimum sample.

| Insight | How it's computed | Needs phone data? |
|---|---|---|
| **Time of day** | Group sells by hour (user's local time). Late night = 00:00–05:00. | No |
| **Revenge buys** | A buy within 15 min after a losing sell. Compare their PnL with normal buys. | No |
| **Overtrading days** | Days with N+ trades vs calm days | No |
| **Hold time** | Quick flips (<10 min) vs longer holds | No |
| **Screen time before a trade** | Minutes spent in trading/social apps in the 60 min before each buy | **Yes** |
| **Doom-scroll days** | Daily hours in Telegram/X vs that day's PnL | **Yes** |
| **Session switching** | Telegram → wallet within 2 min before a buy (bought from a call/shill) | **Yes** |

Trade-only insights work instantly for any wallet. Phone insights use Android's stored usage history (should cover about the last week straight away: **verify in Phase 1**) and get better every day the app is installed.

## 7. Success measures
- A new user sees their first insight in **under 60 seconds**
- Insights match reality when checked by hand on 2 real wallets
- Pledge transaction lands on mainnet and is visible on a Solana explorer
- APK installs and connects + signs on a fresh phone (judges do exactly this)
- Real users: anyone besides us = win; 10+ = great

## 8. Risks
| Risk | Plan |
|---|---|
| Android keeps only a few days of detailed usage events | Test on day 1. Fall back to daily totals (kept longer) + collect from install day. Start collecting on our own phone **now** for the demo. |
| Judges' wallets have no memecoin trades | "Try with a sample wallet" button using a real public trader wallet (labelled clearly). |
| Judges won't have a week of phone data | Phone insights show "collecting: ready in X days" honestly; demo video shows our real week. |
| Old/unmaintained React Native usage-stats libraries | Write our own small Kotlin Expo module (~100 lines). |
| Wallet trades endpoint caps or misses trades | Paginate with cursor, cap at ~2,000 trades, show "based on last N trades". |
| Background checks limited by Android battery rules | 15-min checks are the Android minimum; say "checks every ~15 min", never promise instant. |
| Feels preachy | Tone: a coach friend with data, not a nanny. Dry humour. |
