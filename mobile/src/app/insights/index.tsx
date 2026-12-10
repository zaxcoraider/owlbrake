import { SafeAreaView } from 'react-native-safe-area-context'

import { InsightsFeature } from '@/features/insights/insights-feature'
import { OWL } from '@/features/ui/owl'

export default function Insights() {
  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: OWL.bg, flex: 1 }}>
      <InsightsFeature />
    </SafeAreaView>
  )
}
