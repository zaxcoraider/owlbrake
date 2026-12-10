// Pure helpers for the in-app updater. Tested in version.test.ts.

/** "v0.1.10" -> [0, 1, 10]. Anything that isn't a number counts as 0. */
export function parseVersion(v: string): number[] {
  return v
    .trim()
    .replace(/^v/i, '')
    .split('-')[0]
    .split('.')
    .map((n) => Number.parseInt(n, 10) || 0)
}

/** True when `latest` is a higher version than `current`. */
export function isNewer(latest: string, current: string): boolean {
  const a = parseVersion(latest)
  const b = parseVersion(current)
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] ?? 0
    const y = b[i] ?? 0
    if (x !== y) return x > y
  }
  return false
}

/** Release notes are Markdown on GitHub; show them as plain text. */
export function plainNotes(md: string): string {
  return md
    .replace(/\*\*|__|`/g, '')
    .replace(/^#+\s*/gm, '')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim()
}

export type ReleaseInfo = { version: string; apkUrl: string; sizeBytes: number; notes: string }

type GhRelease = {
  tag_name?: string
  body?: string | null
  draft?: boolean
  prerelease?: boolean
  assets?: { name: string; browser_download_url: string; size: number }[]
}

/** Picks the APK out of a GitHub "latest release" response, or null if there is none. */
export function releaseFromGitHub(r: GhRelease): ReleaseInfo | null {
  if (!r.tag_name || r.draft || r.prerelease) return null
  const apk = r.assets?.find((a) => a.name.toLowerCase().endsWith('.apk'))
  if (!apk) return null
  return {
    apkUrl: apk.browser_download_url,
    notes: plainNotes(r.body ?? ''),
    sizeBytes: apk.size,
    version: r.tag_name.replace(/^v/i, ''),
  }
}
