import { Stack } from 'expo-router/stack'

import { useTheme } from '@/features/shell/data-access/use-theme'

export default function PledgeLayout() {
  const { navigationHeaderOptions } = useTheme()
  return (
    <Stack screenOptions={{ ...navigationHeaderOptions }}>
      <Stack.Screen name="index" options={{ headerShown: false, title: 'Pledge' }} />
    </Stack>
  )
}
