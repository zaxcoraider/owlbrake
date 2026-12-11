# Owlbrake on the Solana dApp Store

Everything the listing needs, ready to paste into the publisher portal (https://publish.solanamobile.com).
Nothing here has been submitted yet: registering costs real SOL and needs the owner's own publisher wallet.

## Ready

| Item | Status |
|---|---|
| Native Android APK (not an .aab) | ✅ `assembleRelease`, arm64 |
| Signed with the release key, not the debug key | ✅ `CN=Owlbrake, O=Owlbrake`, SHA-256 `72caf182…dce9` (check with `apksigner verify --print-certs`) |
| Package name | ✅ `com.owlbrake.app` |
| Version | ✅ `versionCode` 8, `versionName` 0.1.8, both set in `mobile/app.json` (bump both on every update) |
| Privacy policy | ✅ https://owlbrake.app/privacy (also linked in the app: Settings → Privacy policy) |
| Icon 512×512 | ✅ `assets/icon-512.png` |
| Banner 1200×600 | ✅ `assets/banner-1200x600.png` |
| Screenshots (1080×2400) | ✅ `assets/screenshot-1-home.png` … `screenshot-4-pledge.png` |
| Permissions explained | ✅ below |

## Listing text

**Name:** Owlbrake

**Short description (≤ 80 chars):** A calm coach for your 2am trades: habits, tilt alerts and token checks.

**Category:** Finance (tools)

**Website:** https://owlbrake.app · **Support:** https://github.com/zaxcoraider/owlbrake/issues

**Long description:**

> Memecoin traders rarely lose money on bad coins. They lose it in bad moments: late at night, right after a loss, deep in a Telegram chat.
>
> Owlbrake links your phone habits with your real Solana trades and shows which habits cost you money.
>
> • Insights from 90 days of your trades (CoinGecko onchain data): revenge buys, late nights, tiny tokens, scrolling before a buy.
> • A live tilt score, with a notification when you're trading hot.
> • Check before you buy: scan a QR code or paste a token, and see its risk (CoinGecko trust score, mint and freeze rights, liquidity, pool age, top holders) next to how you're trading right now.
> • A 7-day cooldown pledge you sign on Solana, with friends as witnesses.
> • A weekly report card you can share.
>
> Your phone-usage data never leaves your phone. No account, no email. Data by CoinGecko API.

**What's new (0.1.8):** Scan a token QR code before you buy. Privacy policy in Settings.

## Permissions, and why

| Permission | Why |
|---|---|
| Usage access (`PACKAGE_USAGE_STATS`) | Time in chat apps, matched with trades. Stays on the phone. |
| Camera | Only to scan token QR codes. Nothing is saved. Microphone is blocked. |
| Notifications, boot, wake lock | Tilt warnings and reminders from the background check. |
| Install packages | In-app updates from GitHub releases. |

## One-time steps only the owner can do (costs real SOL)

1. **Make the publisher keypair yourself**, in your own terminal (not in a chat or a recorded session):
   `solana-keygen new --silent --outfile ~/.config/solana/publisher.json`. Back the file up: it controls the App NFT forever.
2. Import that key into a wallet, fund it with about **0.2 SOL on mainnet** (the portal shows the exact amount).
3. At https://publish.solanamobile.com: create the publisher, fill in the listing from this file, upload the assets, mint the App NFT.
4. Create an API key there (Dashboard → Settings → API keys).
5. Publish the APK:
   ```bash
   npm install -g @solana-mobile/dapp-store-cli@latest
   dapp-store --apk-file mobile/android/app/build/outputs/apk/release/app-release.apk \
     --keypair ~/.config/solana/publisher.json --whats-new "First release"
   ```
6. Review takes a few business days.

**Never lose** `~/.owlbrake/owlbrake-upload.jks` (the signing key) or the publisher keypair: updates must use the same ones, and there is no recovery.
