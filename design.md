# Owlbrake: Design

## Feeling
**A calm sports-science coach for your 2am self.** Crypto apps shout (neon, rockets, green candles). This app is the quiet friend with the data: dark, soft, honest, a little dry-humoured. Think sleep tracker or Oura ring, not a casino. Built to be opened at night without blinding you.

## Colour (dark first, since most tilt happens at night)
| Use | Colour | Hex (start point) |
|---|---|---|
| Background | Night ink | `#0E1116` |
| Cards | Deep slate | `#171B22` |
| Text | Soft white | `#E9E7E2` |
| Muted text / lines | Fog | `#8B9099` |
| **Calm (low tilt, good habits)** | Sea green | `#3FBF9B` |
| **Warming up (medium tilt)** | Amber | `#E8A33D` |
| **Tilting (high tilt, losses)** | Ember red | `#E0604A` |
| Solana/pledge accent | Soft violet | `#9C8CFF` |

Tilt colours are a gradient on the gauge: green → amber → ember. Losses use ember for numbers only, never full red screens.

## Type
- Headings: **Fraunces** or **Instrument Serif** (human, not techy)
- Body + UI: **Inter**
- Numbers: tabular figures (**JetBrains Mono** or Inter tabular) so amounts line up

## Screens
1. **Onboarding (3 steps, one per screen)**
   1. "Connect your wallet": MWA connect + sign-in message
   2. "Let me see your phone habits": why, what stays on the phone, button → Android Usage access settings
   3. "Which apps do you trade in?": auto-detected list with toggles (Phantom, Telegram, X…)
2. **Home**
   - Big **tilt gauge** (0–100) with one plain sentence: *"Calm. 12 min in trading apps this hour."*
   - Today: trades, PnL, minutes in trading apps
   - Your active pledge + days kept
   - "Data by CoinGecko API" footer
3. **Insights:** a feed of cards. Each card has
   - one big claim: **"After midnight you lose 3.1× more"**
   - the proof: *23 trades · avg −$14 vs −$4.5 · last 90 days*
   - a tiny chart (hour bars / before-vs-after)
   - cards with too little data show "Need 5+ trades to say" instead of a guess
4. **Pledge:** pick a rule from 3 presets → preview the exact memo text → **Sign with wallet** → explorer link → progress (day 3 of 7, kept so far)
5. **Report card (weekly):** best hour, worst hour, revenge-trade cost, screen time vs PnL, pledge result → **Share** image
6. **Settings / Privacy:** tracked apps list, notification on/off + quiet hours, "Your phone data never leaves this phone", **Delete everything**

## Notification copy (coach, not nanny)
- *"3 buys in 10 min after a −$40 loss. It's 1:42am. Want to call it a night?"*
- *"You've been in Telegram for 74 min. Your Telegram-heavy days average −$22."*
- Max 1 per hour. Always mutable. Never shame.

## UI rules
- Plain words: "trades", "profit/loss", "late night". No "PnL", "realised" or "UsageStats" in the main UI.
- Every number can be tapped to see where it came from (CoinGecko / your phone / Solana).
- Always show sample sizes. Never show an insight we can't back.
- "Data by CoinGecko API" on Home, Insights, Report card and in the share image (attribution guide).

## Demo video (3 min) storyboard
1. **0:00–0:20** The hook: *"I lose money at 2am. So do you. Here's the proof."* A real notification popping up on the phone at night.
2. **0:20–0:50** Install → connect wallet with MWA → grant usage access (on a real Android phone)
3. **0:50–1:40** **Insights on a real wallet + a real week of phone data** (the part nobody else has)
4. **1:40–2:15** Live tilt score + notification
5. **2:15–2:40** Sign a pledge → open it on a Solana explorer
6. **2:40–3:00** How CoinGecko + Solana Mobile are used, real users so far, APK link
