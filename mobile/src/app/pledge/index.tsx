import { SafeAreaView } from 'react-native-safe-area-context'

import { PledgeFeature } from '@/features/pledge/pledge-feature'
import { OWL } from '@/features/ui/owl'

export default function Pledge() {
  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: OWL.bg, flex: 1 }}>
      <PledgeFeature />
    </SafeAreaView>
  )
}
