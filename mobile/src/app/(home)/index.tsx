import { SafeAreaView } from 'react-native-safe-area-context'

import { HomeFeature } from '@/features/home/home-feature'
import { OWL } from '@/features/ui/owl'

export default function Home() {
  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: OWL.bg, flex: 1 }}>
      <HomeFeature />
    </SafeAreaView>
  )
}
