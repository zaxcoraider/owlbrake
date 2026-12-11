import { Stack } from 'expo-router/stack'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { OWL } from '@/features/ui/owl'

export default function HomeLayout() {
  const { navigationHeaderOptions } = useTheme()
  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: OWL.bg }, headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen
        name="check"
        options={{ ...navigationHeaderOptions, animation: 'fade_from_bottom', headerShown: true, title: '' }}
      />
    </Stack>
  )
}
