import { Stack } from 'expo-router/stack'

import { useTheme } from '@/features/shell/data-access/use-theme'

export default function InsightsLayout() {
  const { navigationHeaderOptions } = useTheme()
  return (
    <Stack screenOptions={{ ...navigationHeaderOptions }}>
      <Stack.Screen name="index" options={{ headerShown: false, title: 'Insights' }} />
      <Stack.Screen name="report" options={{ animation: 'fade_from_bottom', title: 'Weekly report card' }} />
    </Stack>
  )
}
