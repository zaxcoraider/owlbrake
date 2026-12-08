// Apps Owlbrake watches. Keep the package list in sync with
// modules/usage-stats/android/src/main/AndroidManifest.xml (<queries>), or Android hides them.

export type AppKind = 'wallet' | 'chat' | 'social' | 'exchange' | 'browser'

export type TrackedApp = {
  pkg: string
  label: string
  kind: AppKind
}

export const TRACKED_APPS: readonly TrackedApp[] = [
  { kind: 'wallet', label: 'Phantom', pkg: 'app.phantom' },
  { kind: 'wallet', label: 'Solflare', pkg: 'com.solflare.mobile' },
  { kind: 'wallet', label: 'Backpack', pkg: 'app.backpack.mobile' },
  { kind: 'wallet', label: 'Seeker Wallet', pkg: 'com.solanamobile.wallet' },
  { kind: 'chat', label: 'Telegram', pkg: 'org.telegram.messenger' },
  { kind: 'chat', label: 'Telegram (direct download)', pkg: 'org.telegram.messenger.web' },
  { kind: 'chat', label: 'Telegram X', pkg: 'org.thunderdog.challegram' },
  { kind: 'social', label: 'X', pkg: 'com.twitter.android' },
  { kind: 'chat', label: 'Discord', pkg: 'com.discord' },
  { kind: 'exchange', label: 'Binance', pkg: 'com.binance.dev' },
  { kind: 'browser', label: 'Chrome', pkg: 'com.android.chrome' },
  { kind: 'browser', label: 'Brave', pkg: 'com.brave.browser' },
]

export const TRACKED_PKGS = TRACKED_APPS.map((a) => a.pkg)

export function appLabel(pkg: string): string {
  return TRACKED_APPS.find((a) => a.pkg === pkg)?.label ?? pkg
}

export const isScrollApp = (a: TrackedApp) => a.kind === 'chat' || a.kind === 'social'

/** Chat/social apps that count as "scrolling": all of them except the ones the user switched off. */
export function scrollPkgs(off: string[]): string[] {
  return TRACKED_APPS.filter((a) => isScrollApp(a) && !off.includes(a.pkg)).map((a) => a.pkg)
}
