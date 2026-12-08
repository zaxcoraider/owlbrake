# Project Memory (Long Tail hackathon)

The running log of decisions, status and open questions. Newest first. Update it every work session.

## ▶ START HERE NEXT SESSION (saved 8 Dec 2026)
**Decided 8 Dec: build Owlbrake (was "Tilt") for the Seeker track.** An Android app that links phone-usage habits (Android UsageStatsManager) with Solana memecoin trades (CoinGecko wallet trades) → personal insights, live tilt score + notifications, cooldown pledge signed on Solana.
Plan docs (all rewritten 8 Dec): `prd.md`, `architecture.md`, `phases.md`, `design.md`, `rules.md`, `Hackathondetails.md`. Old Lossmint docs are in `archive/lossmint/`.

**STATUS (end of 8 Dec session): Phases 0–3 DONE, Phase 4 MOSTLY DONE.** Last commit `41a374e` (pushed). Checklist with what's left: `phases.md` Phase 4.
- Backend live: https://owlbrake.vercel.app (CoinGecko key = Vercel sensitive env var). Redeploy: `npx vercel deploy --prod` from repo root.
- App id `com.owlbrake.app`, scheme `owlbrake://`. Dev: start emulator `emulator -avd Medium_Phone_API_37.0`, then `cd mobile && npm run android`.
- Release APK: `cd mobile/android && ./gradlew assembleRelease` → `app/build/outputs/apk/release/app-release.apk`. Tested on emulator 8 Dec (onboarding, wallet connect, tilt, background task). 145 MB, signed with debug key.
- Devnet pledge verified on-chain 8 Dec (sig `3XoZSqpL…`).

**Next (wait for the user's word):**
- "go" → shrink APK (build only arm64-v8a + x86_64), restyle Pledge screen, hand-test error states (backend down, wallet rejects signing).
- "cable" → real-phone test over USB (GO/NO-GO #2: real usage history, real tilt warning, phone insights).
- Then Phase 5 (real users) and Phase 6 (README, GitHub Release, video, submit). Every post / publish / submit / real spend needs the user's OK.

**Open items:**
1. **Name: Owlbrake** (user chose 8 Dec). Other free names found: Degen Doctor, Bag Coach. "Tilt" is taken everywhere. Checked 8 Dec: free .com AND .app + npm: `owlbrake`, `degendetox`, `nightowltrade`. Taken .com: tilt, tiltmeter, tiltproof, tiltwise, tiltbreak, sobrr, kalmo, pausr, steadyhand, owlhour, lastswap, nightswap. X handles not checked.
2. **User: rotate the Helius key** (printed in tool output on 6 Dec). Paste into `.env.local`, never in chat.
3. User has an Android phone and knows React Native (confirmed 8 Dec).
4. GitHub repo created 8 Dec: https://github.com/zaxcoraider/owlbrake (PRIVATE; must be public by submission; memory.md + research/ are in it, so review before going public). Vercel deploy live since Phase 1.

**Time left:** submission closes 15 Dec 23:59 UTC. Aim for 14 Dec.

**Already set up and working:**
- CoinGecko Analyst key in `.env.local` (500/min, 500k/month). MCP `coingecko` logged in and working (8 Dec).
- Next.js 16 app at the repo root → becomes the backend proxy. `lib/coingecko.ts` reusable. Parked Lossmint UI + `/api/scan` to delete in Phase 0 (ask first).

**Test wallets (public):**
- `D5DZxcFQ8uH3MLxvYu14P1B4BJyAv24xZWCe1eNB5dXK` (normal trader, 100+ trades in 4 days: good sample wallet)
- `4Wiegw3NhfFdLeftBCxMYXNAXsiNwRFpNtikixYuZyHm` (small)
- `FHpcNSe6tb2n15bAdq4BkeYWGyZKFD7yLYrH92ng7wCT` (bot, 129 accounts)

## Idea candidates considered (8 Dec 2026), Tilt chosen
- **Top pick: "Proof of Rug"** (working name, not name-checked): verified rug-victim registry. Victim connects wallet, CoinGecko PnL + pool history prove they bought before the rug and lost money; gets a case-file PDF + non-transferable proof-of-loss badge on Solana; projects download the verified list to airdrop real humans. Works without sign-ups (rug victims can be derived from public data). Risks: looks like a recovery scam, two-sided, gaming. Rated 8.5.
- Others: case file only (8), "survive or die?" chart game (7), AI bookkeeper for crypto freelancers (8), trading coach agent (7). Friends investment club dropped (PotBot exists).

## Competitor research (8 Dec 2026)
Searched GitHub for repos created since 25 Nov that mention the hackathon: **635 found** (full list in `research/competitor-repos-2026-12-08.tsv`). This is a lower bound: private repos and repos without a matching description are invisible. Superteam Earn doesn't show submission counts yet.
- **Official submission counts (seen by user on Earn, 8 Dec):** Seeker 61, Consumer 176, Analytics 236, AI Agents 270, Trading 203. Consumer is the least crowded web track.
- Track named in the description: Agents 190, Analytics 64, Trading 30, Seeker 29, Consumer 18 (304 don't say).
- **Most crowded themes:** pool/liquidity/exit analytics ~170, risk radar/scout ~160, due-diligence/pre-swap check ~150, wallet/portfolio/PnL ~57, launchpad survival ~54, "why it moved"/daily brief ~50, backtester ~34, pay-with-any-token checkout ~33 (4+ naira ones), tokenized-stock premium ~32, LP planner ~28.
- **Least crowded:** tax 1 (India VDA), treasury/Squads ~5, whale/copy ~4, alerts ~14, perps/funding ~13.
- **Lossmint is taken:** `jooskiii/longtail` (dead tokens + rent, in progress) and `saintzak/tidy-solana-wallet-cleanup` (Consumer, has screenshots) are near-identical. Plus ~10 "what can I really sell my bag for" tools (exitcheck x2, mark-to-exit, gidiup, exit-plan...).
- Pattern worth noting: local, country/community-specific consumer apps stand out (Nisab zakat, India VDA tax, Bitkub baht route).

## Status
- **Phase:** Phase 0 done (emulator); waiting for "go phase 1"
- **Last updated:** 8 Dec 2026

## Decisions
| Date | Decision | Why |
|---|---|---|
| 8 Dec | **Build Tilt (working name) in the Seeker track** | Seeker has 61 entries vs 176–270 elsewhere; user has Android + React Native; phone-usage data is Android-only, so it passes "only makes sense on a phone"; 0 similar among ~80 Seeker repos |
| 8 Dec | Dropped: Lossmint (2 near-copies: jooskiii/longtail, Tidy), Survive-or-die game (One Sol exists), parents wallet (Nana/Espresso Cash exist), friends club (PotBot) | Copies found |
| 8 Dec | Proof of Rug kept as the backup idea (Consumer track) | Most unique idea found, but bigger track |
| 8 Dec | Name: **Owlbrake** | Free on .com/.app/npm/GitHub/hackathon list; fits night trading + brake |
| 6 Dec | Track: **Consumer Apps** | AI Agents and Trading look crowded (lesson from NEAR, where Agents had about 960 entries). Users "do" something here. |
| 6 Dec | CANDIDATE only (not chosen): **Lossmint** (dead-memecoin cleanup + loss report) | Fits the "long tail" theme, uses less common CoinGecko data (wallet PnL, liquidity), Dec 31 deadline creates urgency for real users |
| 6 Dec | Name "Lossmint" | Free on npm, GitHub and .com (checked 6 Dec). X handle and .app not checked yet. |
| 6 Dec | Web app only, solo | Android takes too long alone |
| 6 Dec | Rejected: the 5 sample ideas on the track page, "Wallet Wrapped", memecoin vs stocks regret calculator | Too obvious or not useful enough |

## Done
- [x] Joined hackathon on Superteam Earn
- [x] Claimed CoinGecko API key (Analyst, free until 31 Dec)
- [x] Planning docs written (prd, architecture, rules, phases, design, Hackathondetails)
- [x] CoinGecko Agent Skill + MCP servers added; Next.js app created, git initialised (not committed yet)

## Lessons (Owlbrake)
- 8 Dec: CoinGecko wallet-trades `kind` (buy/sell) is the POOL's side, not the wallet's (e.g. "buy" TOKEN→SOL exists). Derive direction from what the wallet gave/got. Cash = SOL/USDC/USDT.
- 8 Dec: real USDC mint is `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` (watch the typo `EPjFWJd5…`).
- Wallet trades: per_page max 300; `from`/`to` ISO (`YYYY-MM-DDTHH:MM`), must be sent together.
- Our average-cost PnL matched CoinGecko `/pnl` per token to the cent (8 tokens, sample wallet).
- Sample wallet D5DZ… did 230 trades in 7 days: great demo data.
- 8 Dec: CoinGecko wallet trades reject from/to windows over 30 days (400 "window cannot exceed 30 days"). Backend fetches newest 30-day chunk first, shared page budget (12 pages = 3,600 trades), returns `coveredFrom`.
- 8 Dec: devnet/testnet RPC faucets are closed to scripts (410: use faucet.solana.com in a browser).
- 8 Dec: expo-background-task skips its run while the app is in the foreground. To test: home button, then `adb shell cmd jobscheduler run -f -n androidx.work.systemjobscheduler com.anonymous.mobile <id>`.
- Emulator reaches the Mac's `next dev` at http://10.0.2.2:3000 (EXPO_PUBLIC_API_URL default).

## Open questions (Owlbrake)
- 8 Dec: GO/NO-GO #2 (days of usage history on day one) still pending: user has no USB cable yet ("cable later"). Run it via Tools > Owlbrake data check on the real phone as soon as it's connected.
- Backend live at https://owlbrake.vercel.app (Vercel project zaxcoraiders-projects/owlbrake).
- [x] Wallet trades with timestamps from CoinGecko? **GO (8 Dec):** `/onchain/networks/solana/wallets/{addr}/trades`, 100/page + cursor, has block_timestamp, kind, USD prices.
- [ ] How many days of usage events does Android return on first install? (Phase 1 go/no-go)
- [ ] Which Solana Mobile template (Expo) fits best? Check when scaffolding.

## Open questions (old, Lossmint)
- [x] PnL test (6 Dec): **GO.** `/onchain/wallets/{addr}/pnl?networks=solana` returns per token: average_buy_price_usd, total_buy_usd, total_sell_usd, realized/unrealized_pnl_usd. Max 100 per page, so use `page` to get more. Bot wallets can have 1M+ tokens, so cap the scan.
- [x] `/onchain/wallets/{addr}/balances?networks=solana` returns price_usd, value_usd and **total_reserve_in_usd** (liquidity per holding), which covers the "can it be sold?" check in one call.
- [ ] Balances returned only 6 and 2 holdings on test wallets. It probably skips unresolved/dead tokens, so still scan token accounts via RPC to catch dead coins + empty accounts.
- [ ] `/top_traders` returned 404 for BONK; not needed for MVP.
- [ ] Is the "Lossmint" X handle free?
- [ ] Which RPC: Helius free tier enough?
- [ ] Current Solana rent per token account (sources say ~0.00204 SOL for old accounts, ~0.00149 for new). Read real values from the chain, never hardcode.
- [ ] Do we personally have / know wallets full of dead memecoins to test with?

## Competitors to keep in mind
- Wallet cleaners: Sol Incinerator (~2% fee), SolReclaim, Solana Compass rent reclaim, Solsweep, PumpCleanup, Sol BBQ
- Tax tools with loss harvesting: CoinTracker (Prime $199/yr), Koinly, Awaken, Blockpit
- **Our difference:** free, memecoin-focused, cleanup + loss report in one flow, built on CoinGecko prices

## Lessons / notes
- 6 Dec: decided NOT to use Helius Sender (tips cost users 6–8% of reclaimed rent; speed not needed). Maybe SWQOS-only (0.000005 SOL tip) for Jupiter sells later if sells fail to land.
- 6 Dec: copycat tokens exist (fake "USD1" mint GnCb…). Classifier must never trust symbols, only mints + CoinGecko data.
- `/onchain/networks/solana/tokens/multi` takes up to 50 addresses and returns price, total_reserve_in_usd (liquidity), image, coingecko_coin_id, so one call covers price + liquidity + metadata.
- Every CoinGecko call costs a credit, even failed ones, so cache everything.
- Webhooks aren't included in hackathon access.
- 8 Dec: release builds shrink code with R8, which removed WorkManager's database class, so the release APK crashed on launch (the debug build was fine). Fixed with keep rules in app.json (expo-build-properties extraProguardRules). Always test the RELEASE APK, not just the dev build.
- 8 Dec: the "nearby devices" prompt in the dev build comes from React Native's debug manifest (ACCESS_LOCAL_NETWORK for the dev server). The release APK doesn't ask for it.
- 8 Dec: the release APK is 145 MB because it carries 4 chip types. Can shrink by building only arm64-v8a for phones (Seeker is arm64), keeping x86_64 for the emulator.
- 8 Dec: Uniwind requires every theme (light AND dark) to define the same variables, so --radius has to sit in both.
