# Owlbrake brand

- `owlbrake-mark.svg` – the owl alone (transparent)
- `owlbrake-icon.svg/.png` – app-icon tile
- `owlbrake-logo.svg/.png` – owl + wordmark (transparent, for dark backgrounds); `-dark` has the night-ink background
- `owlbrake-x-header` (1500×500), `owlbrake-readme-header` (1280×400), `owlbrake-avatar` (square)

Colours: night ink `#0E1116`, sea green `#3FBF9B`, amber `#E8A33D`, soft white `#E9E7E2`, fog `#8B9099`.
Wordmark: Fraunces SemiBold, outlined to paths (no font needed to view). "Owl" soft white, "brake" amber.

Regenerate: `npm i opentype.js sharp` in a scratch folder, then
`node make-brand.mjs mobile/node_modules/@expo-google-fonts brand`
