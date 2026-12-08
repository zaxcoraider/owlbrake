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

export const owlStore = {
  /** Wallet the background tilt check watches (the connected one). */
  getWatchedWallet: () => storage.getString('watchedWallet') ?? null,
  setWatchedWallet: (w: string | null) => (w ? storage.set('watchedWallet', w) : storage.remove('watchedWallet')),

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

  clearAll: () => storage.clearAll(),
}
