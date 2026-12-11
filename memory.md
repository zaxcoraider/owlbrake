# Project Memory (Long Tail hackathon)

The running log of decisions, status and open questions. Newest first. Update it every work session.

## ▶ START HERE NEXT SESSION (saved 11 Dec 2026, evening)
**Latest state (overrides older blocks below where they differ):**
- **SUBMITTED** on Superteam Earn (Seeker track), all fields filled incl. tweet + X handle. Seeker track had 102 entries (11 Dec). Cash only for 1st–3rd ($3,000 / $2,000 / $1,250 + Seekers); 4th–5th = Seeker + 6-month plan. Deadline 15 Dec 23:59 UTC, results 22 Dec.
- **Released 11 Dec:** v0.1.7 "Check before you buy" (backend `/api/token-check` + `lib/token-risk.ts`; app `mobile/src/features/check`; verdict joins CoinGecko token risk with tilt, hour, 90-day record; "Wait 30 min and remind me"). v0.1.8 QR scan (expo-camera, mic blocked, Solana Pay spl-token aware), privacy page https://owlbrake.app/privacy (+ Settings link), versionCode 8 in app.json. **QR scan confirmed on the user's real phone.**
- **dApp Store pack** in `dapp-store/` (listing text, icon, banner, 4 screenshots, permission reasons, publish steps). NOT submitted: needs the user's own publisher keypair + ~0.2 mainnet SOL (needs OK).
- Note: "Scan before you buy" is one of the track's own sample ideas; Owlbrake's difference is pairing it with the trader's habits/tilt.
- X post published 11 Dec tagging @coingecko_api @solanamobile @superteam.
- CoinGecko usage 11 Dec: ~650 / 500,000 monthly calls.
- Last commit 8180c20. Local-only (on purpose): `superteam-submission.md`, `demo-video-script.md`.
- **NEXT:** real users (short Telegram/X outreach text when user says "users"); optionally update Earn entry with the v0.1.7/0.1.8 line before 15 Dec; optional dApp Store submit (needs OK + SOL); optional mainnet pledge (needs OK). Demo video does not show v0.1.7/0.1.8.

## (older) START HERE (saved 9 Dec 2026, night)
**Latest state (overrides the older block below where they differ):**
- Repo PUBLIC: https://github.com/zaxcoraider/owlbrake · README done · Release **v0.1.1** (owlbrake.apk) · site **https://owlbrake.app** (landing page; bought on Vercel, expires Dec 2027, $15/yr renewal). App API still on owlbrake.vercel.app; wallet identity uri = owlbrake.app (fixed Solflare "scam site").
- Real-phone test (user's Android + Solflare) passed: connect, usage access, insights, warning, sponsored devnet pledge.
- **NEXT (user said "next session"):** (a) DONE 10 Dec: reject in Solflare on real phone shows "You cancelled in the wallet, nothing was signed" (v0.1.2); smoothness + sample load time still unreported; (b) fix list → v0.1.2: sample-wallet phone-data mixing, grey notification icon. User said they'll "test and fix in next session", so start these when they come back.
- **10 Dec: v0.1.2 code done + verified on emulator (release APK):** "End early (counts as broken)" on active pledge (2-step confirm, signs broken result; tested Decline → friendly msg, Approve → back to Pick one rule); pledges filtered per network (devnet test never blocks mainnet) on Pledge/Home/report; sample or pasted wallets never mix in this phone's data (Insights note, Home hides Chat apps, report hides scroll line, tilt skips phone); notification icon = white owl (expo-notifications plugin, assets/images/notification-icon.png, color #3FBF9B). app.json version 0.1.2. GitHub Release v0.1.2 PUBLISHED 10 Dec with user OK. v0.1.3 PUBLISHED 10 Dec with user OK (pledge errors = auto-closing toast). REAL PHONE 10 Dec: in-app update 0.1.2 -> 0.1.3 worked; reject toast auto-closes; End early approve works (Solflare, wallet 6dWVG...n2Xth). v0.1.4 RELEASED 10 Dec with user OK (user updated real phone in-app, confirmed): arm64-only APK 85 -> ~48 MB (emulator is arm64 too, so same APK tests there); success messages are now auto-closing toasts too. NOTE: uiautomator dump lists ALL mounted tabs, so text matching is unreliable; use screenshots.
- **10 Dec (later): UI polish + in-app updater done, verified on emulator.** UI: sentence-case labels (Label), no native header bars on tab roots (SafeAreaView + big Fraunces title), gauge on background, text-link actions (TextAction), grouped Settings (Group), Insights unified with OWL tokens + Fraunces claims. Updater: Settings > App updates checks GitHub releases/latest, downloads APK with progress, opens Android installer (REQUEST_INSTALL_PACKAGES; expo-file-system + expo-intent-launcher). Tested: 0.1.0 test build updated itself to v0.1.1 keeping data. NOTE: only works for releases that include an .apk asset; users on v0.1.1 need one manual install of v0.1.2 (install over, no delete needed: same signing key).
- Then: Phase 5 real users, demo video, submit (needs OK). Days-of-usage-history check still needs adb (cable role fix or Wi-Fi debugging).

## (older) START HERE (saved 9 Dec 2026, end of day)
**Owlbrake** (Seeker track): Android app linking phone-usage habits (UsageStatsManager) with Solana memecoin trades (CoinGecko wallet trades) → insights, live tilt score + warnings, cooldown pledge signed on Solana. Plan docs: `prd.md`, `architecture.md`, `phases.md`, `design.md`, `rules.md`, `Hackathondetails.md`.

**STATUS: Phases 0–4 done except real-phone checks.** Last commit `fcfbf38` (pushed to private repo https://github.com/zaxcoraider/owlbrake).

**Done 9 Dec (all verified on emulator):**
- APK 145 → 85 MB; Pledge restyled; friendly errors (backend down, wallet decline "You cancelled in the wallet…", not enough SOL).
- Brand kit in `brand/` (owl mark, logo, X header, README header, avatar; `make-brand.mjs` regenerates).
- Motion: animated splash (native → JS hand-off), tab/stack transitions, dark nav theme, ambient glow by tilt level, gauge count-up, sparks on sign, owl loader. Respects reduce-motion.
- Seeker: `.skr` name (primary, else first owned via getSkrDomains) + "◆ SEEKER" badge if wallet holds Seeker Genesis Token (`wallet-identity.tsx`), on Home + Pledge.
- Release signing: keystore `~/.owlbrake/owlbrake-upload.jks` (alias owlbrake), password only in `~/.gradle/gradle.properties`; config plugin `mobile/plugins/with-release-signing.js`. **User must back these up** (needed for dApp Store updates).
- Template dev screens (tools/, wallet/) redirect away in release; package renamed.
- **Sponsored devnet fees:** `POST /api/sponsor-pledge` (app/api/sponsor-pledge, lib/sponsor.ts) builds a memo-only tx with Owlbrake's devnet wallet `fsSUmcdqd6TD2KYn8j972nsYukzAb2NEChzAGZg3UBF` as fee payer; app (`execute-sponsored-memo.ts`) has the wallet sign, sends with network retry. Only Owlbrake memo formats, per-IP + 6/wallet/hour limits. Falls back to user-paid if sponsor unavailable. Key: `SPONSOR_SECRET_KEY` in `.env.local` + Vercel (sensitive). Funded 5 devnet SOL. Verified: 0-SOL Fake Wallet pledge tx `2rSqcjTy…` (fee paid by sponsor).
- Public devnet RPC faucet is CLOSED (410) — that's why sponsoring exists. Test-SOL card (copy address / faucet / re-check) only shows on testnet, or devnet if sponsor fails.

**9 Dec evening:** README.md written + pushed (commit 1d2293d; screenshots in docs/screenshots from emulator). GitHub Release v0.1.0 created with owlbrake.apk (README links releases/latest/download/owlbrake.apk). Repo made PUBLIC 9 Dec with user OK; download link verified (200, full 85 MB). Scan done: no keys in git history or APK; commit emails are GitHub no-reply.

**owlbrake.app (9 Dec):** user bought it on Vercel (attached to project, www too). Solflare showed "scam site detected" on connect with identity uri owlbrake.vercel.app → v0.1.1 sends identity uri https://owlbrake.app; API stays on owlbrake.vercel.app (new domain DNS was not resolving everywhere yet). Landing page at owlbrake.app (app/page.tsx). Release v0.1.1 published. CONFIRMED by user on real phone: v0.1.1 connects to Solflare on devnet with no scam warning.

**Real-phone test 9 Dec (user's Android, Solflare, v0.1.1, no cable):** connect OK; usage access OK (chat apps 2m); insights + sample + report card OK; Preview warning notification OK; sponsored devnet pledge OK (tx rFUFmC6s…, fee payer = sponsor, memo owlbrake:pledge:v1:no-night…). Still to check: reject in wallet, smoothness, days of usage history (needs adb).
Fix list (waiting for user OK): (1) sample-wallet mode mixes user's phone time with sample trades (report card chat line + 3 phone cards) → hide/explain in sample mode; (2) notification small icon is a grey square → white owl icon + green accent via expo-notifications plugin.

**Cable attempt 9 Dec (failed, retry later):** user has a USB-C to USB-C cable; Mac saw no USB device because the PHONE was powering the Mac (phone in host role). Fix next time: phone USB notification → "USB controlled by: Connected device", "File transfer", charging the connected device OFF; plug into Mac first; accept Mac's "Allow accessory" + phone's "Allow USB debugging". Fallback: Wireless debugging (pair code + IP:port, `adb pair`/`adb connect`).

**NEXT: cable test** (user replies "cable" with phone plugged in, USB debugging on): install release APK, check (1) days of usage history (GO/NO-GO #2), (2) real tilt warning, (3) Phantom sign + reject, (4) motion smoothness, (5) .skr/badge if Seeker wallet. Raw pledge errors log to logcat as `[owlbrake] pledge failed:`.
Then Phase 5 (real users) and Phase 6 (README, GitHub Release, ≤3-min video, make repo public after reviewing memory.md + research/, submit on Superteam Earn). Every post / publish / submit / real spend needs the user's OK.
Video clips: 7 proposed earlier, user hasn't picked — not built.

**Open items (user):** (Helius key: user chose to keep it, 9 Dec; checked not in git history) back up keystore + password; own mainnet pledge (needs OK); second phone. (CoinGecko API key form: DONE, confirmed 9 Dec.)

**How to run:**
- Backend: https://owlbrake.vercel.app — redeploy `npx vercel deploy --prod` from repo root (GitHub push also auto-deploys). Tests: `npm test` (root, 10) and `cd mobile && npm test` (37).
- Emulator: `~/Library/Android/sdk/emulator/emulator -avd Medium_Phone_API_37.0`. Fake Wallet installed on it (address HG8t54Z7…W1AkZ, has an active devnet pledge now).
- Release APK: `cd mobile/android && ./gradlew assembleRelease` → `app/build/outputs/apk/release/app-release.apk`; `adb install -r` (same key, keeps data). `mobile/android` is generated (not in git); config lives in app.json + plugins.
- Deadline 15 Dec 23:59 UTC, aim 14 Dec.

**Test wallets (public):** `D5DZxcFQ8uH3MLxvYu14P1B4BJyAv24xZWCe1eNB5dXK` (busy trader, good sample), `4Wiegw3NhfFdLeftBCxMYXNAXsiNwRFpNtikixYuZyHm` (small), `FHpcNSe6tb2n15bAdq4BkeYWGyZKFD7yLYrH92ng7wCT` (bot). Seeker wallets with .skr + SGT for testing: alice.skr, bob.skr, john.skr.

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

## 10 Dec (afternoon): v0.1.5 RELEASED with user OK (README + .env.example + screenshot updated per rules first)
- **Money you'd have kept** (Insights hero): union of trades behind "worse" habits; sample wallet +$764.
- **Tiny-token insight** (CoinGecko liquidity now < $50k): sample wallet −$2.48 vs +$0.09 a trade.
- **Pledge witnesses**: friend opens owlbrake.app/w/<pledgeSig>?c=devnet (own page; dial.to is PAUSED/503, don't rely on it). Page: injected wallet provider signs, else "Open in Phantom/Solflare" deep links. Solana Action also at /api/actions/witness (GET/POST, actions.json). Tx = memo `owlbrake:witness:v1:<sig16>` + 0-lamport transfer carrying reference key sha256("owlbrake-witness:"+sig); devnet fee sponsored. /api/witnesses lists them; /api/witness-send relays only witness txs. App shows witnesses on the active pledge + "Ask a friend to witness" share.
- Verified: node test wallet witnessed via local + live; app shows "1 witness"; page renders on emulator Chrome. NOT yet tested: real Phantom/Solflare in-app browser signing (needs user's phone).

- **Demo video script** (10 scenes, ElevenLabs VO, ~2:50): `demo-video-script.md` in the project root. Saved 10 Dec, NOT committed (repo is public; user records later). Update scene 5 numbers to match the screen before making the VO.

- **10 Dec: new website home page live** (user OK "push"): live wallet check in the hero (reuses mobile insights engine; .vercelignore lets only mobile/src/features/insights/util through), eye-tracking owl, local-time chip, owl favicon set (favicon.ico, icon.svg, apple-icon.png). Stats strip "+$764" is a fixed number and will drift.

- **10 Dec (evening): v0.1.6 RELEASED** (user OK "fix restricted then release"). Restricted-setting hint for Usage access (Android 13+ sideload block) in onboarding/Insights/Settings + README step; Home connect prompt after Disconnect (was blank); Settings usage state refreshes live. Tested on emulator: block reproduced via appops, hint -> App info -> allow -> grant -> "on". Download hash matches, cert 72caf182..., in-app check says Up to date.
- Demo video (silent, 2:55) made from emulator recordings: ~/Movies/owlbrake-demo/ (not in repo). Scene 9 lacks real Solflare signing.
