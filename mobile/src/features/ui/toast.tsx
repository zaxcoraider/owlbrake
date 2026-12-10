import Ionicons from '@expo/vector-icons/Ionicons'
import { useEffect } from 'react'
import { Pressable, Text } from 'react-native'
import Animated, { FadeInDown, FadeOutDown, ReduceMotion } from 'react-native-reanimated'

import { OWL } from '@/features/ui/owl'

/**
 * Short message that floats above the tab bar, then leaves on its own.
 * Tap to close it sooner. Render it outside the page's ScrollView.
 */
export function Toast({
  message,
  onHide,
  tone = 'error',
  duration = 4000,
}: {
  message: string
  onHide: () => void
  tone?: 'error' | 'info'
  duration?: number
}) {
  useEffect(() => {
    const t = setTimeout(onHide, duration)
    return () => clearTimeout(t)
  }, [message, onHide, duration])

  const color = tone === 'error' ? OWL.ember : OWL.calm
  return (
    <Animated.View
      entering={FadeInDown.duration(220).reduceMotion(ReduceMotion.System)}
      exiting={FadeOutDown.duration(200).reduceMotion(ReduceMotion.System)}
      pointerEvents="box-none"
      style={{ bottom: 16, left: 16, position: 'absolute', right: 16 }}
    >
      <Pressable
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        accessibilityHint="Tap to close"
        onPress={onHide}
        style={{
          alignItems: 'center',
          backgroundColor: '#1F252E',
          borderColor: OWL.line,
          borderRadius: 16,
          borderWidth: 1,
          elevation: 8,
          flexDirection: 'row',
          gap: 12,
          paddingHorizontal: 16,
          paddingVertical: 14,
        }}
      >
        <Ionicons color={color} name={tone === 'error' ? 'close-circle' : 'checkmark-circle'} size={22} />
        <Text style={{ color: OWL.text, flex: 1, fontSize: 15, lineHeight: 21 }}>{message}</Text>
      </Pressable>
    </Animated.View>
  )
}
