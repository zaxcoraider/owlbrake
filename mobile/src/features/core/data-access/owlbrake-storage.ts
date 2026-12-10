import { atom } from 'nanostores'
import { createMMKV } from 'react-native-mmkv'

import type { Pledge } from '@/features/pledge/util/pledge'
import type { TiltResult } from '@/features/tilt/util/tilt'

// Owlbrake's small on-device store (MMKV). Used by screens AND the background task.
// Nothing here is sent anywhere.
const storage = createMMKV({ id: 'owlbrake' })

function getJson<T>(key: string): T | null {
  const s = storage.getString(key)
  if (!s) return null
  try {
    return JSON.parse(s) as T
  } catch {
    return null
  }
}
const setJson = (key: string, v: unknown) => storage.set(key, JSON.stringify(v))

export type LastTilt = TiltResult & { at: number }

/** Has the user finished (or skipped) onboarding? Reactive, so the root layout can switch screens. */
export const onboardedStore = atom<boolean>(storage.getBoolean('onboarded') ?? false)
/** Look at the sample wallet instead of a connected one (chosen in onboarding or settings). */
export const sampleModeStore = atom<boolean>(storage.getBoolean('sampleMode') ?? false)

export const owlStore = {
  /** Wallet the background tilt check watches (the connected one). */
  getWatchedWallet: () => storage.getString('watchedWallet') ?? null,
  setWatchedWallet: (w: string | null) => (w ? storage.set('watchedWallet', w) : storage.remove('watchedWallet')),

  /** True once the user has been sent to Android's Usage access screen. */
  wasUsageAsked: () => storage.getBoolean('usageAsked') ?? false,
  setUsageAsked: () => storage.set('usageAsked', true),

  isMuted: () => storage.getBoolean('muted') ?? false,
  setMuted: (m: boolean) => storage.set('muted', m),

  getLastNotifiedAt: () => storage.getNumber('lastNotifiedAt') ?? null,
  setLastNotifiedAt: (ms: number) => storage.set('lastNotifiedAt', ms),

  getLastTilt: () => getJson<LastTilt>('lastTilt'),
  setLastTilt: (t: LastTilt) => setJson('lastTilt', t),

  getPledges: () => getJson<Pledge[]>('pledges') ?? [],
  savePledge: (p: Pledge) => {
    const all = getJson<Pledge[]>('pledges') ?? []
    setJson('pledges', [...all.filter((x) => x.signature !== p.signature), p])
  },

  setOnboarded: (v: boolean) => {
    storage.set('onboarded', v)
    onboardedStore.set(v)
  },
  setSampleMode: (v: boolean) => {
    storage.set('sampleMode', v)
    sampleModeStore.set(v)
  },

  /** Apps the user switched OFF (package names). Everything else counts, including apps installed later. */
  getOffPkgs: () => getJson<string[]>('offPkgs') ?? [],
  setOffPkgs: (pkgs: string[]) => setJson('offPkgs', pkgs),

  /** Delete everything Owlbrake stored on this phone (back to onboarding). */
  deleteEverything: () => {
    storage.clearAll()
    onboardedStore.set(false)
    sampleModeStore.set(false)
  },
}
