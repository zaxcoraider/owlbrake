import { Stack } from 'expo-router/stack'

import { OWL } from '@/features/ui/owl'

export default function HomeLayout() {
  return <Stack screenOptions={{ contentStyle: { backgroundColor: OWL.bg }, headerShown: false }} />
}
