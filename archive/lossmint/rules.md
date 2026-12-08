# Lossmint: Rules

These rules apply to everyone working on this project, Claude included. If something here conflicts with a request, stop and ask.

## 1. Secrets (breaking these can disqualify us)
- **Never commit API keys.** Real keys live only in `.env.local`. `.gitignore` must cover `.env*` except `.env.example`.
- The CoinGecko key is **server-side only**. Never name it `NEXT_PUBLIC_...` and never send it to the browser.
- Never paste keys, private keys or seed phrases into chat, issues, commits, screenshots or the demo video.
- If a key ever leaks: regenerate it immediately, then clean the git history.

## 2. User money (real mainnet funds)
- **We never hold user funds or keys.** All transactions are signed in the user's own wallet.
- **Burning is never automatic.** Every burn appears in the preview and needs the user's signature.
- **Simulate every transaction** before asking for a signature. Skip anything that fails, and tell the user.
- A token in the Keep pile is never touched by any instruction.
- Test on our own wallet with small amounts before anyone else uses it.
- No hidden fees. If we ever add a fee, it's shown clearly in the preview.

## 3. Honest data (fabricated results disqualify us)
- Every number on screen and in the report comes from CoinGecko, Jupiter or the chain. Never invent or estimate silently.
- If data is missing, show "unknown", not a guess.
- The demo and README show real results only. The public counter counts real transactions only.

## 4. Hackathon requirements
- "Data by CoinGecko API" shown wherever CoinGecko data appears (follow the attribution guide).
- "Not tax advice" shown on the preview and the report.
- Only code written from 1 Dec 2026 onward.
- Don't copy or re-skin Builder Kit recipes.

## 5. Scope
- MVP first (F1–F10 in prd.md). Nice-to-haves only once the MVP works on mainnet.
- If a phase runs over, cut scope. Don't push the deadline.
- Aim to submit **14 Dec**, one day before the real deadline.

## 6. Code
- TypeScript, strict mode.
- All CoinGecko calls go through `lib/coingecko.ts`. All thresholds live in `config/thresholds.ts`.
- Cache CoinGecko responses. Every call costs a credit, even failed ones.
- Small commits with clear messages. Push to GitHub daily.
- Nothing is posted, published or sent from the user's accounts without the user's OK.

## 7. Talking
- Plain words in the UI. No jargon ("Sell", "Burn", "Keep", "SOL back").
- Status updates: short, honest, and blunt about problems.
