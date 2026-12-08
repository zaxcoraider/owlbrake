# Lossmint: Product Requirements

**One line:** Clean the dead memecoins out of your Solana wallet before Dec 31: sell what can still be sold, burn the rest, get your rent SOL back, and download a loss report.

**Track:** Consumer Apps · **Deadline:** 15 Dec 2026, 23:59 UTC

---

## 1. The problem
Solana traders end the year with wallets full of dead or near-dead memecoins.
- Each token account locks up a small amount of SOL as rent (~0.002 SOL each, less for newer accounts). 50 dead tokens means real SOL stuck.
- In many countries a loss only counts for tax when you **sell or dispose of** the token. Holding a dead coin doesn't count. The tax year ends Dec 31 in many places, the US included.
- Doing this by hand is painful: you have to check every token, find out whether anyone will still buy it, sell or burn it one by one, and write down what you paid and what you got.

Existing tools only solve half the problem:
- **Wallet cleaners** (Sol Incinerator, SolReclaim, etc.) burn and close accounts but give you no loss record.
- **Tax tools** (CoinTracker, Koinly, Awaken) find losses but are paid, general-purpose, and don't do the cleanup.

## 2. Who it's for
**Main user:** a Solana memecoin trader with 10–200 small or dead tokens who wants their SOL back and a record of their losses before year end.
**Second user:** an accountant or tax tool that receives the loss report (CSV).

## 3. Goals
1. A user connects a wallet and sees **every token sorted into Sell / Burn / Keep** in under 30 seconds.
2. One flow to approve all actions. The user signs everything in their own wallet.
3. A **loss report** (CSV) with CoinGecko prices at the time of each action.
4. **Real users on mainnet before 15 Dec.** Target: 25+ wallets cleaned, with total SOL reclaimed shown publicly.

## 4. Not doing (non-goals)
- No tax advice and no tax calculations per country. We show amounts; the user or their accountant decides.
- No NFTs (tokens only) for the MVP.
- No custody. We never hold user funds or keys.
- No accounts or login. Wallet connect only.
- No mobile app.

## 5. Features

### Must have (MVP)
| # | Feature | Detail |
|---|---|---|
| F1 | Connect wallet | Phantom, Solflare, Backpack via Solana wallet adapter. Mainnet. |
| F2 | Scan | List all SPL + Token-2022 token accounts, including empty ones. |
| F3 | Price + liquidity | For each token: CoinGecko onchain price, best pool liquidity, token info. |
| F4 | Cost basis / PnL | CoinGecko wallet PnL: what the user paid vs what it's worth now. |
| F5 | Sort into piles | **Sell** (has buyers and a sale is worth more than fees), **Burn** (no buyers or worth less than fees), **Keep** (in profit, blue chip, or user choice). The user can move any token between piles. |
| F6 | Preview | Before signing: what will happen to each token, SOL you'll get back, fees, total loss realised. |
| F7 | Execute | Sell via Jupiter, then burn + close accounts in batches. Close empty accounts. |
| F8 | Loss report | CSV download: token, mint, amount, action, date/time, CoinGecko price, proceeds, cost basis, loss, tx signature. |
| F9 | Attribution | "Data by CoinGecko API" wherever data is shown. |
| F10 | Disclaimer | "Not tax advice" on the report and the preview. |

### Nice to have (only if time allows)
- Shareable card: "I reclaimed 0.12 SOL and closed 43 dead coins with Lossmint".
- Public counter: total SOL reclaimed / wallets cleaned (makes real usage visible to judges).
- "Watch" mode: scan any wallet address read-only, no connect needed.
- PDF version of the report.

## 6. User flow
1. Land on the page, then **Connect wallet**
2. Scanning... ("Checking 47 tokens with CoinGecko")
3. Results: three columns (Sell / Burn / Keep) with totals at the top
4. Adjust piles (drag or toggle)
5. **Review**: full preview with numbers
6. Sign transactions in your wallet (batched)
7. Done: SOL reclaimed, loss total, **Download report**, share card

## 7. How we measure success
- Works end to end on mainnet (judging rule).
- 25+ real wallets cleaned before judging.
- Report numbers can all be traced to CoinGecko data and tx signatures (no invented numbers).
- 3-minute demo that a stranger understands.

## 8. Risks (blunt)
| Risk | How bad | Plan |
|---|---|---|
| CoinGecko wallet PnL doesn't work well for Solana memecoins | **High.** The loss report depends on it | Test on day 1. Fallback: cost basis from the user's own swap history (token trades endpoint + OHLCV), or let the user type it in. |
| Judges see "just another burner" | High | Lead the demo with the loss report and the year-end hook, not the burning. |
| Bug burns a token the user wanted | High (real money) | Burn is never automatic. Clear preview. Simulate every transaction first. Test on our own wallet with small amounts. |
| Tax rules differ by country | Medium | "Not tax advice", show raw numbers only. |
| Not enough real users | Medium | Start sharing on X and in Telegram groups by Dec 11. Offer to clean friends' wallets. |
| Solo + 9 days | Medium | Strict phases (see phases.md). Cut nice-to-haves first. |
