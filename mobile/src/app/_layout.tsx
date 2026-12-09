import '../global.css'
// Defines the background tilt task. Must run at startup, outside any component.
import '@/features/tilt/data-access/tilt-task'

import { Fraunces_400Regular_Italic, Fraunces_600SemiBold, useFonts } from '@expo-google-fonts/fraunces'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useStore } from '@nanostores/react'
import * as Notifications from 'expo-notifications'
import { DarkTheme, ThemeProvider } from 'expo-router'
import { Tabs } from 'expo-router/js-tabs'
import * as SplashScreen from 'expo-splash-screen'
import { useCallback, useEffect, useState } from 'react'
import type { ColorValue } from 'react-native'
import { Uniwind } from 'uniwind'

import { AppProviders } from '@/features/core/data-access/app-providers'
import { onboardedStore } from '@/features/core/data-access/owlbrake-storage'
import { OnboardingFeature } from '@/features/onboarding/onboarding-feature'
import { AnimatedSplash } from '@/features/ui/animated-splash'
import { OWL } from '@/features/ui/owl'

// Owlbrake is dark-only: it gets opened at night.
Uniwind.setTheme('dark')
SplashScreen.preventAutoHideAsync().catch(() => undefined)
// Instant swap: the animated splash draws the same owl in the same place, then takes over.
SplashScreen.setOptions({ duration: 0, fade: false })

// Navigation surfaces in Owlbrake colours (otherwise screens flash light grey while they slide in).
const NAV_THEME = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: OWL.bg,
    border: OWL.line,
    card: OWL.bg,
    primary: OWL.calm,
    text: OWL.text,
  },
}

// Show tilt warnings even while the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
})

export default function Layout() {
  const [fontsLoaded, fontError] = useFonts({ Fraunces_400Regular_Italic, Fraunces_600SemiBold })
  const ready = fontsLoaded || !!fontError
  const [intro, setIntro] = useState(true)
  const endIntro = useCallback(() => setIntro(false), [])
  useEffect(() => {
    // Normally the animated splash hides the native one on its first frame; this is the fallback.
    if (ready && !intro) SplashScreen.hideAsync().catch(() => undefined)
  }, [ready, intro])
  if (!ready) return null

  return (
    <ThemeProvider value={NAV_THEME}>
      <AppProviders>
        <Root />
        {intro ? <AnimatedSplash onDone={endIntro} /> : null}
      </AppProviders>
    </ThemeProvider>
  )
}

function Root() {
  const onboarded = useStore(onboardedStore)
  return onboarded ? <AppTabs /> : <OnboardingFeature />
}

type IconName = React.ComponentProps<typeof Ionicons>['name']
type TabIconProps = { color: ColorValue; focused: boolean; size: number }

function tabIcon(on: IconName, off: IconName) {
  function TabIcon({ color, focused, size }: TabIconProps) {
    return <Ionicons color={color as string} name={focused ? on : off} size={size} />
  }
  return TabIcon
}

function AppTabs() {
  return (
    <Tabs
      screenOptions={{
        animation: 'shift',
        headerShown: false,
        transitionSpec: { animation: 'timing', config: { duration: 240 } },
        sceneStyle: { backgroundColor: OWL.bg },
        tabBarActiveTintColor: OWL.calm,
        tabBarHideOnKeyboard: true,
        tabBarInactiveTintColor: OWL.fog,
        tabBarStyle: { backgroundColor: OWL.bg, borderTopColor: OWL.line },
      }}
    >
      <Tabs.Screen name="(home)" options={{ tabBarIcon: tabIcon('moon', 'moon-outline'), title: 'Home' }} />
      <Tabs.Screen name="insights" options={{ tabBarIcon: tabIcon('pulse', 'pulse-outline'), title: 'Insights' }} />
      <Tabs.Screen
        name="pledge"
        options={{ tabBarIcon: tabIcon('shield-checkmark', 'shield-checkmark-outline'), title: 'Pledge' }}
      />
      <Tabs.Screen
        name="settings"
        options={{ tabBarIcon: tabIcon('settings', 'settings-outline'), title: 'Settings' }}
      />
      {/* Template screens kept for development, hidden from the tab bar. */}
      <Tabs.Screen name="wallet" options={{ href: null }} />
      <Tabs.Screen name="tools" options={{ href: null }} />
    </Tabs>
  )
}
