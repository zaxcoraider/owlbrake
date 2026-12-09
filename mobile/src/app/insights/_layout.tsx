import { Stack } from 'expo-router/stack'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiHeaderTitle } from '@/features/shell/ui/shell-ui-page-header'

export default function InsightsLayout() {
  const { foregroundColor, navigationHeaderOptions, tintColor } = useTheme()
  return (
    <Stack screenOptions={{ ...navigationHeaderOptions }}>
      <Stack.Screen
        name="index"
        options={{
          headerTitle: () => (
            <ShellUiHeaderTitle
              foregroundColor={foregroundColor}
              icon="pulse-outline"
              tintColor={tintColor}
              title="Insights"
            />
          ),
          title: 'Insights',
        }}
      />
      <Stack.Screen name="report" options={{ animation: 'fade_from_bottom', title: 'Weekly report card' }} />
    </Stack>
  )
}
