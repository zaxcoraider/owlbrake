import Constants from 'expo-constants'
import { Directory, File, Paths } from 'expo-file-system'
import { getContentUriAsync } from 'expo-file-system/legacy'
import { startActivityAsync } from 'expo-intent-launcher'

import { isNewer, type ReleaseInfo, releaseFromGitHub } from '@/features/update/util/version'

// Updates come from the public GitHub repo's latest release (same signing key, so Android
// installs over the old app and keeps all data).
const LATEST = 'https://api.github.com/repos/zaxcoraider/owlbrake/releases/latest'

export const currentVersion = (): string => Constants.expoConfig?.version ?? '0.0.0'

export type UpdateCheck = { status: 'latest' } | { status: 'available'; release: ReleaseInfo }

export async function checkForUpdate(): Promise<UpdateCheck> {
  const res = await fetch(LATEST, { headers: { Accept: 'application/vnd.github+json' } })
  if (!res.ok)
    throw new Error(res.status === 403 ? 'Too many checks. Try again in an hour.' : 'Could not reach GitHub.')
  const release = releaseFromGitHub(await res.json())
  if (!release || !isNewer(release.version, currentVersion())) return { status: 'latest' }
  return { release, status: 'available' }
}

/** Downloads the APK into the cache, reporting 0..1 progress. */
export async function downloadUpdate(release: ReleaseInfo, onProgress: (p: number) => void): Promise<File> {
  const dir = new Directory(Paths.cache, 'updates')
  if (dir.exists) dir.delete() // old downloads
  dir.create()
  const dest = new File(dir, `owlbrake-${release.version}.apk`)
  const task = File.createDownloadTask(release.apkUrl, dest, {
    onProgress: ({ bytesWritten, totalBytes }) => {
      const total = totalBytes > 0 ? totalBytes : release.sizeBytes
      if (total > 0) onProgress(Math.min(1, bytesWritten / total))
    },
  })
  const file = await task.downloadAsync()
  if (!file) throw new Error('Download stopped.')
  return file
}

const FLAG_GRANT_READ_URI_PERMISSION = 1
/** Opens Android's installer. The first time, Android asks to allow installs from Owlbrake. */
export async function installUpdate(file: File): Promise<void> {
  const uri = await getContentUriAsync(file.uri)
  await startActivityAsync('android.intent.action.VIEW', {
    data: uri,
    flags: FLAG_GRANT_READ_URI_PERMISSION,
    type: 'application/vnd.android.package-archive',
  })
}
