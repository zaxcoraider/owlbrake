# Lossmint: Build Phases

**Today:** Sat 6 Dec · **Target submit:** Sun 14 Dec · **Hard deadline:** Mon 15 Dec, 23:59 UTC
Solo, so each phase has a clear "done when". If a phase runs late, cut scope rather than moving the deadline.

---

## Phase 0: Setup + the big test (6–7 Dec)
- [x] Claim CoinGecko API key
- [x] Put the key in `.env.local` (never in chat). Key verified: 500/min, 500k/month
- [x] Add CoinGecko MCP + Agent Skill to Claude Code (MCP needs /mcp login)
- [x] Create Next.js project (local, builds OK)
- [ ] GitHub repo (public) + Vercel deploy of an empty page
- [x] Get a mainnet RPC key (Helius free). Sender NOT used (0.001 SOL tip per tx would eat 6–8% of reclaimed rent)
- [x] **GO / NO-GO TEST (6 Dec): GO.** call `/onchain/wallets/{address}/pnl` on 3 real memecoin-heavy wallets. Does it give a usable cost basis per token?
  - **Yes:** continue as planned
  - **No:** switch to the fallback (trades + OHLCV) or rethink the idea **today**

**Done when:** empty site is live on Vercel and we know whether PnL works.

## Phase 1: Scan + sort (8–9 Dec)
- [x] Wallet connect (Phantom, Solflare, Backpack)
- [x] Scan all token accounts (SPL + Token-2022, including empty ones)
- [x] `/api/scan`: prices, token details, liquidity, PnL from CoinGecko (batched + cached)
- [x] Classifier → Sell / Burn / Keep (+ safety: listed-but-unpriced → Keep)
- [x] Board UI with totals; user can move tokens between piles (needs a real-wallet click test in browser)

**Done when:** connecting a real wallet shows a correct sorted board.

## Phase 2: Actions on mainnet (10–11 Dec)
- [ ] Burn + close in batches, with simulation first
- [ ] Close empty accounts
- [ ] Sell via Jupiter, then close
- [ ] Review screen with full preview
- [ ] Test on our own wallet with small amounts, then a friend's

**Done when:** a full clean of a real wallet works end to end on mainnet.

## Phase 3: Report + polish (12 Dec)
- [ ] CSV loss report (all fields from prd.md F8)
- [ ] "Done" screen: SOL back, loss total, download
- [ ] Attribution + "not tax advice" everywhere they're needed
- [ ] Design pass (design.md)
- [ ] Error states: no tokens, RPC down, tx failed

**Done when:** a stranger can use it without help.

## Phase 4: Real users (start 11 Dec, push 12–14 Dec)
- [ ] Post build-in-public updates on X (tag @coingecko_api @superteam). **Your OK before each post.**
- [ ] Share in Solana / memecoin Telegram groups and with friends
- [ ] Nice-to-have if time: share card + public counter
- [ ] Fix what users hit

**Done when:** 25+ real wallets cleaned (stretch goal; any real users are a win).

## Phase 5: Submit (13–14 Dec)
- [ ] README: setup, `.env.example`, "How CoinGecko API is used", "How Solana is used", 2–4 screenshots
- [ ] Record a demo of 3 minutes max: problem, scan, piles, sign, report, real-user numbers
- [ ] Check: no keys in git history
- [ ] Submit on Superteam Earn (Consumer Apps). **Your OK before submitting.**

**Done when:** submitted by 14 Dec, with 15 Dec as buffer.

---

## Cut list (drop in this order if behind)
1. PDF report
2. Watch mode (read-only address)
3. Public counter
4. Share card
5. Selling via Jupiter (burn-only + report still works; say so honestly)
