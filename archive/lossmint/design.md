# Lossmint: Design

## Feeling
**Calm year-end bookkeeping, not degen casino.** Everyone else in crypto uses neon gradients and rockets. Lossmint should feel like a clean ledger that's finally been tidied up: quiet, trustworthy, a little dry-humoured about the losses. Trust matters because users are signing real transactions.

## Colour
| Use | Colour | Hex (start point) |
|---|---|---|
| Background | Warm paper | `#F6F4EE` |
| Text | Ink | `#1B1B1A` |
| Lines / muted text | Graphite | `#8A877F` |
| **Accent: SOL back, success** | Mint | `#2FBF8F` |
| Losses (numbers, not alarms) | Muted brick | `#B4553F` |
| Burn pile | Ash grey | `#6E6A63` |
| Sell pile | Ink blue | `#2D4B73` |
| Keep pile | Mint outline | `#2FBF8F` |

Dark mode: swap paper/ink and keep the accents.

## Type
- Headings: a serif with character (e.g. **Fraunces** or **Instrument Serif**), giving the ledger feel
- Body + UI: **Inter** or **Geist**
- Numbers: **tabular figures** (monospace digits), e.g. **JetBrains Mono** / Geist Mono for amounts

## Screens
1. **Landing:** one line ("Close the year on your dead coins."), one subline (sell what sells, burn the rest, get your SOL back, keep a loss report), one button: **Connect wallet**. Small "Data by CoinGecko API" in the footer.
2. **Scanning:** ledger lines filling in, "Checking 47 tokens with CoinGecko…"
3. **Board:** three columns: **Sell · Burn · Keep**. Each token is a row: icon, symbol, amount, value now, what you paid, loss. Totals bar at the top: *SOL you'll get back · Loss realised · Tokens touched*. Tap a row to move it.
4. **Review:** a receipt-style list of exactly what will happen, fees included. "Not tax advice" line. Button: **Sign N transactions**.
5. **Done:** big mint number "+0.12 SOL back". Loss total. **Download report (CSV)**. Optional share card.

## UI rules
- Plain words: Sell, Burn, Keep, SOL back. No "dust", "ATA" or "rent-exempt" in the main UI (fine in an info tooltip).
- Every number shows its source on hover (CoinGecko / Jupiter / chain).
- Burn always needs an extra look: rows in the burn pile show "can't be sold: no buyers" or "worth less than the fee".
- Mobile-friendly web layout (many users open wallets on phones).
- "Data by CoinGecko API" visible on the board, the review screen, the report and the footer (follow the attribution guide).

## Demo video (3 min) storyboard
1. 0:00–0:20: the problem: a wallet full of dead coins, Dec 31 coming
2. 0:20–1:00: connect + scan, then the board sorts itself
3. 1:00–1:40: review, sign, SOL comes back
4. 1:40–2:20: **the loss report** (the part competitors don't have)
5. 2:20–3:00: real users so far, how CoinGecko + Solana are used, link
