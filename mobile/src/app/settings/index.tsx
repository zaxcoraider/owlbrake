import { SafeAreaView } from 'react-native-safe-area-context'

import { SettingsFeatureEntry } from '@/features/settings/settings-feature-entry'
import { OWL } from '@/features/ui/owl'

export default function Settings() {
  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: OWL.bg, flex: 1 }}>
      <SettingsFeatureEntry />
    </SafeAreaView>
  )
}
