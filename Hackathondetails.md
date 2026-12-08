# Long Tail Hackathon: all the details

Collected 6 Dec 2026 from the Superteam Earn page, the official AI Agents track page and the Long Tail Builder Kit.
Official page: https://superteam.fun/earn/hackathon/long-tail

## Key dates
| What | When |
|---|---|
| Build window | 1–15 Dec 2026 |
| Claim free API key (form) | by 12 Dec, 23:59 UTC ✅ **done** |
| **Submission deadline** | **15 Dec 2026, 23:59 UTC** |
| Results | 22 Dec 2026 |
| Free Analyst API access ends | 31 Dec 2026 |

## Organisers
CoinGecko API + Superteam (Solana). Solana Mobile sponsors the Seeker track.

## Tracks (5 winners each)
| Track | Total value | Who it's for |
|---|---|---|
| Analytics, Data & Media | $27,310 | People mainly *read* what it produces |
| AI Agents | $27,310 | The main thing built is the agent |
| Consumer Apps | $27,310 | People mainly *use* it to do something |
| Trading & Financial Markets | $27,310 | Tools for trading or managing money, bots included |
| **Seeker Mobile Apps** ← our pick (8 Dec) | $16,442 | Native Android apps |

## Entries per track (official counts the user saw on Earn, 8 Dec)
| Track | Entries |
|---|---|
| AI Agents | 270 |
| Analytics | 236 |
| Trading | 203 |
| Consumer | 176 |
| **Seeker** | **61** |

## Seeker track prizes
| Place | Cash | Plus |
|---|---|---|
| 1st | $3,000 USDC | 3 Seeker phones ($500 each) + Analyst plan |
| 2nd | $2,000 USDC | 2 Seeker phones + Analyst plan |
| 3rd | $1,250 USDC | 1 Seeker phone + Analyst plan |
| 4th | none | 1 Seeker phone + smaller API plan |
| 5th | none | 1 Seeker phone + smaller API plan |
(Phone split worked out from the page's totals: 6,048 / 4,548 / 3,298 / 1,274 / 1,274. 8 phones in total.)

## Seeker track: extra requirements
- **Start from an official template:** `npx solana-mobile@latest create` (templates.solanamobile.com)
- **Native Android:** Expo, React Native or Kotlin. Wrapped web apps / PWAs / webshell are rejected.
- **Working wallet flow:** connect + sign through Mobile Wallet Adapter or Seeker Connect. Judges install the APK and test it themselves.
- **No API key in the APK:** call CoinGecko through our own backend/proxy.
- Works on devnet or mainnet.
- A mobile app enters Seeker **or** Consumer, not both.
- **Judges' lens:** does it only make sense on a phone, and does the wallet flow work when a judge installs the APK?
- **Bonus points:** Seeker-specific features (SKR, Seeker Genesis Token), ready for the dApp Store.
- **Submit:** public repo, **APK linked from README** (GitHub Release works), video ≤3 min showing the wallet flow on a Seeker/Android/emulator with Fake Wallet, README with setup + `.env.example`, "How Coingecko API is used", "How Solana Mobile is used", 2–4 screenshots.
- Claude Code setup: `npx skills add solana-mobile/solana-mobile-skills -g -y`. Test with the **Fake Wallet** before writing features.
- Build in public: tag @solanamobile, @coingecko_api, @superteam.

## Prizes per track (Consumer, Agents, Analytics, Trading)
| Place | Cash | Plus |
|---|---|---|
| 1st | $3,000 USDC | 1-yr CoinGecko Lite plan ($5,988) |
| 2nd | $2,000 USDC | 1-yr Lite plan |
| 3rd | $1,250 USDC | 1-yr Lite plan |
| 4th | none | 1-yr Analyst plan ($1,548) |
| 5th | none | 1-yr Analyst plan |

- **Only the top 3 get cash.** API plans can't be turned into cash.
- Places can go unawarded if no project is good enough.
- Winners send their CoinGecko account email within 14 days of 22 Dec. Plans are applied by 15 Jan 2027.

## Eligibility rules
- Open worldwide (subject to Superteam Earn terms and CoinGecko regional rules).
- Must be **built during the hackathon**. An old project may enter only with a clearly new feature built from 1 Dec, described in the README.
- One project per track. You can enter several tracks with *different* projects.
- **CoinGecko API data must be a core part** of the product.
- **Must use Solana:** onchain data, wallet connect, signing, payments, programs, Actions/Blinks.
- **Never commit API keys.** Leaked keys or fabricated results = disqualified.

## What judges score
1. **Usefulness:** a real problem for a specific user. Would they use it next week?
2. **CoinGecko data at work:** the data drives the product.
3. **Execution:** works end to end, and a judge can run it from the README.
4. **Solana integration:** meaningful use.
5. **Design and demo:** clear UX and a clear 3-minute story.

## What to submit (on Superteam Earn)
- [ ] Link to the live app
- [ ] Public GitHub repo
- [ ] Demo video, max 3 minutes (YouTube, Loom or X), viewable with the link
- [ ] README with:
  - [ ] Setup steps + `.env.example` (no real keys)
  - [ ] "How CoinGecko API is used" section
  - [ ] "How Solana is used" section
  - [ ] 2–4 screenshots or GIFs
- [ ] "Data by CoinGecko API" credit wherever data is shown (attribution guide)

## Not considered for prizes
- Slides, mock-ups or concept videos without a working build
- Mentioning CoinGecko without really using the API
- A template or Builder Kit recipe with a new skin
- Leaked keys, fabricated results, one project in several tracks

## API access (our free Analyst key)
- 500,000 calls/month, 500 calls/minute. Every call counts, even failed ones.
- REST + WebSocket (10 connections). **No webhooks** (email support@coingecko.com, subject "[Hackathon] Webhook access").
- Key is for our project only. Don't share, sell or publish it.
- Solana network ID in the API: `solana`
- Base URL: `https://pro-api.coingecko.com/api/v3`, header `x-cg-pro-api-key`

## Claude Code setup (from the track page)
```
npx skills add coingecko/skills -g -y
claude mcp add --transport http coingecko https://mcp.pro-api.coingecko.com/mcp
claude mcp add --transport http coingecko-docs https://docs.coingecko.com/mcp
```

## Help and links
- Builders Telegram group (link on the hackathon page)
- CoinGecko docs: https://docs.coingecko.com (full index: https://docs.coingecko.com/llms.txt)
- Builder Kit: https://faint-thicket-5vqq.here.now (unofficial-looking host, content matches)
- Build in public: tag @coingecko_api and @superteam on X
