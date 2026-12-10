import { Button } from 'heroui-native/button'
import { useState } from 'react'
import { Text, View } from 'react-native'
import type { File } from 'expo-file-system'

import { checkForUpdate, currentVersion, downloadUpdate, installUpdate } from '@/features/update/data-access/updater'
import type { ReleaseInfo } from '@/features/update/util/version'
import { Num, OWL } from '@/features/ui/owl'

type State =
  | { step: 'idle' }
  | { step: 'checking' }
  | { step: 'latest' }
  | { step: 'available'; release: ReleaseInfo }
  | { step: 'downloading'; release: ReleaseInfo; progress: number }
  | { step: 'ready'; release: ReleaseInfo; file: File }
  | { step: 'error'; message: string; release?: ReleaseInfo }

const mb = (b: number) => `${Math.round(b / 1_000_000)} MB`

/** Settings row: check GitHub for a newer Owlbrake, download it, hand it to Android's installer. */
export function UpdateCard() {
  const [s, setS] = useState<State>({ step: 'idle' })

  async function check() {
    setS({ step: 'checking' })
    try {
      const r = await checkForUpdate()
      setS(r.status === 'latest' ? { step: 'latest' } : { release: r.release, step: 'available' })
    } catch (e) {
      setS({ message: e instanceof Error ? e.message : 'Could not check for updates.', step: 'error' })
    }
  }

  async function download(release: ReleaseInfo) {
    setS({ progress: 0, release, step: 'downloading' })
    let file: File
    try {
      file = await downloadUpdate(release, (progress) => setS({ progress, release, step: 'downloading' }))
    } catch {
      setS({ message: 'The download stopped. Check your internet and try again.', release, step: 'error' })
      return
    }
    setS({ file, release, step: 'ready' })
    await installUpdate(file).catch(() => undefined) // "Install" button stays to retry
  }

  const release = 'release' in s ? s.release : undefined

  return (
    <View className="gap-3">
      <View className="flex-row items-baseline justify-between">
        <Text style={{ color: OWL.text, fontSize: 16 }}>Version {currentVersion()}</Text>
        {s.step === 'latest' ? <Text style={{ color: OWL.calm, fontSize: 14 }}>Up to date</Text> : null}
      </View>

      {release && s.step !== 'error' ? (
        <View className="gap-1">
          <Text style={{ color: OWL.calm, fontSize: 15, fontWeight: '600' }}>
            Version {release.version} is ready ({mb(release.sizeBytes)})
          </Text>
          {release.notes ? (
            <Text numberOfLines={4} style={{ color: OWL.fog, fontSize: 13, lineHeight: 19 }}>
              {release.notes}
            </Text>
          ) : null}
        </View>
      ) : null}

      {s.step === 'downloading' ? (
        <View className="gap-2">
          <View style={{ backgroundColor: OWL.line, borderRadius: 999, height: 6, overflow: 'hidden' }}>
            <View style={{ backgroundColor: OWL.calm, height: 6, width: `${Math.round(s.progress * 100)}%` }} />
          </View>
          <Num style={{ color: OWL.fog, fontSize: 13 }}>Downloading… {Math.round(s.progress * 100)}%</Num>
        </View>
      ) : null}

      {s.step === 'ready' ? (
        <Text style={{ color: OWL.fog, fontSize: 13, lineHeight: 19 }}>
          The first time, Android asks you to allow installs from Owlbrake. Your data and pledges stay.
        </Text>
      ) : null}

      {s.step === 'error' ? <Text style={{ color: OWL.ember, fontSize: 14 }}>{s.message}</Text> : null}

      {s.step === 'available' || (s.step === 'error' && s.release) ? (
        <Button onPress={() => void download(release!)}>Download and install</Button>
      ) : s.step === 'ready' ? (
        <Button onPress={() => void installUpdate(s.file)}>Install</Button>
      ) : s.step === 'downloading' ? null : (
        <Button isDisabled={s.step === 'checking'} variant="outline" onPress={() => void check()}>
          {s.step === 'checking' ? 'Checking…' : 'Check for updates'}
        </Button>
      )}
    </View>
  )
}
