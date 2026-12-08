# Owlbrake: Rules

These rules apply to everyone working on this project, Claude included. If something here conflicts with a request, stop and ask.

## 1. Secrets (breaking these can disqualify us)
- **Never commit API keys.** Real keys live only in `.env.local` (backend) and Vercel env vars. `.gitignore` covers `.env*` except `.env.example`.
- **No CoinGecko key in the APK, ever.** The app calls our backend; only the backend holds the key. Before release: unzip the APK and grep for the key.
- Anything starting with `EXPO_PUBLIC_` or `NEXT_PUBLIC_` is visible to everyone. Never put secrets there.
- Never paste keys, private keys or seed phrases into chat, issues, commits, screenshots or the demo video.
- If a key ever leaks: regenerate it immediately, then clean the git history.

## 2. User privacy (this app sees sensitive data)
- **Phone-usage data never leaves the phone.** No uploading, no analytics on it, no logging it on the backend.
- The backend only receives public wallet addresses. Don't log them beyond Vercel defaults.
- Ask for usage access only after explaining why, in plain words. The app works (trade-only insights) if the user says no.
- A "Delete everything" button wipes all local data.

## 3. User money
- **The app never moves funds.** The only transaction is the pledge memo, signed by the user in their own wallet, and it costs only the network fee.
- Show the exact memo text and the fee before signing.
- (If the optional panic-button swap is ever built: preview, simulate, user signs, no hidden fees.)

## 4. Honest data (fabricated results disqualify us)
- Every number comes from CoinGecko, the user's phone or the chain. Never invent or silently estimate.
- Always show sample sizes. Hide insights with too little data (min 5 trades per group).
- Unknown cost basis = "unknown", never a guess.
- Sample/demo data is always clearly labelled as such. The demo video shows real data.
- No financial advice: we show patterns in the user's own data.

## 5. Hackathon requirements (Seeker track)
- Native Android app started from the official template (`npx solana-mobile@latest create`). No wrapped web apps.
- Connect + sign through Mobile Wallet Adapter / Seeker Connect.
- "Data by CoinGecko API" wherever CoinGecko data appears (attribution guide).
- Installable APK linked from the README. Works on mainnet.
- Only code written from 1 Dec 2026. Don't copy or re-skin Builder Kit recipes.

## 6. Scope
- MVP first (F1–F8 in prd.md). Nice-to-haves only once the MVP works on a real phone.
- One phase at a time (phases.md). Claude waits for "go phase N".
- If a phase runs over, cut scope. Don't move the deadline. Aim to submit **14 Dec**.

## 7. Code
- TypeScript strict, in both the app and the backend. Kotlin only for the usage-stats module.
- All CoinGecko calls go through `lib/coingecko.ts`. All thresholds live in config files.
- Insights engine and PnL logic are pure functions with unit tests.
- Cache CoinGecko responses: every call costs a credit, even failed ones.
- Small commits with clear messages. Push daily once the repo exists.
- Nothing is posted, published, released or submitted from the user's accounts without the user's OK.

## 8. Talking
- Plain words in the UI. Coach, not nanny.
- Status updates: short, honest, blunt about problems.
