import { useEffect, useState } from 'react'
import { AppState, Linking, Platform, Text, View } from 'react-native'

import UsageStats from '../../../../modules/usage-stats'
import { owlStore } from '@/features/core/data-access/owlbrake-storage'
import { OWL, TextAction } from '@/features/ui/owl'

/** Sends the user to Android's Usage access screen and remembers that they went. */
export function openUsageAccess() {
  owlStore.setUsageAsked()
  UsageStats.openSettings()
}

/** Usage access state, refreshed whenever the user comes back to the app. */
export function useUsageAccess() {
  const read = () => ({ asked: owlStore.wasUsageAsked(), granted: UsageStats.hasPermission() })
  const [state, setState] = useState(read)
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') setState(read())
    })
    return () => sub.remove()
  }, [])
  return state
}

// Android 13+ blocks Usage access for apps installed outside an app store ("Restricted setting"):
// the switch is greyed out until the user allows it in App info. Shown only after a try that didn't work.
export function RestrictedHint() {
  const { asked, granted } = useUsageAccess()
  if (Platform.OS !== 'android' || Number(Platform.Version) < 33 || !asked || granted) return null
  return (
    <View style={{ backgroundColor: 'rgba(232,163,61,0.08)', borderColor: 'rgba(232,163,61,0.35)', borderRadius: 14, borderWidth: 1, gap: 6, padding: 14 }}>
      <Text style={{ color: OWL.text, fontSize: 15, fontWeight: '600' }}>Switch greyed out?</Text>
      <Text style={{ color: OWL.fog, fontSize: 14, lineHeight: 20 }}>
        Android blocks this for apps installed outside the Play Store. Open App info, tap ⋮ at the top right, choose
        &quot;Allow restricted settings&quot;, then try again.
      </Text>
      <TextAction color={OWL.amber} onPress={() => void Linking.openSettings()}>
        Open App info
      </TextAction>
    </View>
  )
}
