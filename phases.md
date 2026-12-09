# Owlbrake: Build Phases

**Today:** Mon 8 Dec · **Target submit:** Sun 14 Dec · **Hard deadline:** Mon 15 Dec, 23:59 UTC
Solo. One phase at a time: finish its "done when" before starting the next. If a phase runs late, cut scope (see the cut list), never the deadline.
**Rule:** Claude waits for your "go phase N" before starting each phase.

---

## Phase 0: Setup (Mon 8 Dec) ⏱ ~3 h
- [ ] **You:** rotate the Helius key, paste the new one into `.env.local` (never in chat)
- [ ] **You:** on your Android phone, enable Developer options + USB debugging, install Phantom (or Solflare) and the Solana Mobile **Fake Wallet**
- [x] **You:** install Android Studio (SDK + emulator): done 8 Dec (Java 17 via Homebrew openjdk@17, paths in ~/.zshrc)
- [x] Install the Solana Mobile agent skills (`npx skills add solana-mobile/solana-mobile-skills -g -y`)
- [x] Scaffold the app: `npx solana-mobile@latest create mobile --template expo-kit-wallet`
- [x] Run it on the **emulator** + **connect + sign message with the Fake Wallet**: ✅ 8 Dec
- [ ] Same on your real phone with Phantom (waiting for a USB cable)
- [x] Delete the parked Lossmint UI + `/api/scan` (OK'd 8 Dec); `lib/coingecko.ts` kept
- [x] Name: **Owlbrake** (X handle: user to check)
- [x] First commit (key scan clean) + GitHub repo https://github.com/zaxcoraider/owlbrake (private for now)

**Done when:** the template app runs on your phone and a message gets signed through MWA.
**Status 8 Dec: DONE on the emulator.** Real-phone check moves to Phase 1 (needs a USB cable).

## Phase 1: Data foundations + two go/no-go tests (Tue 9 Dec)
- [x] ~~GO/NO-GO #1: does CoinGecko give a wallet's trades with timestamps?~~ **GO (tested 8 Dec):** `/onchain/networks/solana/wallets/{addr}/trades`, 100 per page + cursor
- [x] Kotlin module `mobile/modules/usage-stats`: permission check, open settings, events, daily totals, installed apps, oldest-event probe
- [ ] **GO/NO-GO #2:** on first install, how many days of usage events does your phone return? (≥3 days = great; only daily totals = adjust insights; nothing = phone insights collect from install day only)
- [x] Backend `/api/trades` (300/page, cursor, cap 2,100, cache, validation, rate limit) + `lib/pnl.ts` with 7 unit tests
- [x] Token names/prices included in `/api/trades` (separate `/api/tokens` not needed yet)
- [x] Backend live: https://owlbrake.vercel.app (key stored as Vercel sensitive env var)
- [x] Debug screen in the app (Tools → Owlbrake data check): trades with PnL + app usage
- [x] Hand-check PnL: 8 tokens vs CoinGecko `/pnl`, all match to the cent (8 Dec)

**Done when:** the app on your phone shows your real trades with PnL and your real phone usage.

## Phase 2: Insights (Wed 10 Dec)
- [x] Insights engine `mobile/src/features/insights/util/insights.ts` + 11 tests: time of day, revenge buys, busy days, hold time
- [x] Phone insights coded + tested: scrolling before a buy, doom-scroll days, buying straight from chat (real-phone check pending)
- [x] Min-sample rule (5 trades / 3 days per side), "no real difference" under a 10% gap, window labels
- [x] Insights tab: PnL header, cards with claim + proof + compare bars + hour chart
- [x] "Try a sample wallet" (D5DZ…, labelled "a real public trader")
- [ ] Check insights by hand on 2 wallets (1 done: sample wallet matches an independent Python check)

**Done when:** you open the app and see at least 3 true insights about your own wallet + phone.

## Phase 3: Live tilt score + Solana pledge (Thu 11 Dec)
- [x] Tilt score (0–100, 5 tested signals) + meter card at the top of Insights
- [x] Background task every ~15 min + local notification (max 1/hour, mute switch). Verified on emulator: task runs when app is closed
- [x] Pledge flow: 3 rules → memo → MWA sign + send → explorer link. Devnet pledge finalized 8 Dec: 3XoZSqpLNEW3GQhE1XjN… (mainnet pledge = user's call, from their own wallet)
- [x] Pledge check against real trades → kept/broken → sign result memo → streak (code + 7 tests)
- [ ] Test the notification for real (trade at night on a tiny amount, or a test trigger)

**Done when:** your phone warns you on its own, and a pledge is visible on a Solana explorer.

## Phase 4: Design, onboarding, polish (Fri 12 Dec) — mostly done 8 Dec
- [x] Design pass: onboarding (3 steps), Home (tilt gauge, today, pledge), Insights, Report card, Settings/Privacy, Pledge (restyled 9 Dec: radio cards, day dots, memo preview, history)
- [x] Weekly report card + share image (tested: share sheet opens with the card image)
- [x] Empty states: wallet with no trades (offers sample wallet), report card blocks need 3+ trades, revenge cost "not enough data" vs "no extra cost"
- [x] Backend down (9 Dec, emulator offline): 25s timeout, plain messages, Home shows "Last known (time)" in grey, recovers when online
- [x] Not enough SOL: plain message before the wallet opens
- [x] Wallet decline (connect + sign) shows a plain sentence (emulator, 9 Dec); [ ] recheck with Phantom on the real phone
- [x] APK 145 MB → 85 MB (arm64-v8a + x86_64 only, resource shrinking), set in app.json so prebuild keeps it
- [x] "Data by CoinGecko API" on Home, Insights, report card, Settings; privacy text + delete everything
- [x] Release APK works on the emulator with Fake Wallet: onboarding, wallet connect, tilt check, background task with app closed (8 Dec)
- [ ] Release APK on a **second** real phone (waiting on cable / friend)
- [x] Seeker Genesis Token badge + .skr name (9 Dec)
- [x] Sponsored devnet fees: judges with 0 SOL can pledge (9 Dec, verified tx 2rSqcjTy…)
- [x] Release signing key, brand kit, motion pass (9 Dec)
- [ ] Nice-to-have if on time: widget

**Done when:** a stranger can install the APK and get their first insight without your help.

## Phase 5: Real users (start Fri 12, push Sat 13)
- [ ] Give the APK to 3–10 Android traders you know (friends, Telegram/Discord groups)
- [ ] Build-in-public posts on X tagging @solanamobile @coingecko_api @superteam (**your OK before each post**)
- [ ] Fix whatever they hit; collect 1–2 quotes for the demo (with permission)

**Done when:** at least a few real people besides you have used it.

## Phase 6: Submit (Sat 13 – Sun 14 Dec)
- [ ] README: setup, `.env.example` (backend + mobile), "How CoinGecko API is used", "How Solana Mobile is used", 2–4 screenshots, APK link
- [ ] APK as a **GitHub Release** (your OK)
- [ ] Demo video ≤3 min showing the wallet flow on a real phone (storyboard in design.md)
- [ ] Check: no keys in git history, no key in the APK (`unzip` + grep)
- [ ] Submit on Superteam Earn, **Seeker track** (**your OK before submitting**)

**Done when:** submitted by 14 Dec, with 15 Dec as buffer.

---

## Cut list (drop in this order if behind)
1. Panic button (Jupiter swap)
2. dApp Store-ready build
3. Sleep proxy insight
4. Seeker Genesis Token badge
5. Home-screen widget
6. Pledge result memo + streak (keep the pledge itself)
7. Session-switching insight (Telegram→wallet)

**Never cut:** MWA connect + sign, CoinGecko trades + insights, phone-usage insights, the APK working on a fresh phone.
