// Plays once per cold start, on top of the app: eyes open → blink → brake bar slides out →
// "Owlbrake" fades up → the whole layer lifts away into Home. ~1.7 s. Skipped with Remove animations.
import * as SplashScreen from 'expo-splash-screen'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

import { EASE_OUT } from '@/features/ui/motion'
import { FONT, OWL } from '@/features/ui/owl'
import { OwlMark } from '@/features/ui/owl-mark'

export function AnimatedSplash({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion()
  // Start moving only once Android's own (static) splash is gone, so the two never overlap.
  const [started, setStarted] = useState(false)
  const layer = useSharedValue(1)
  const word = useSharedValue(0)
  const grow = useSharedValue(START_SCALE)

  useEffect(() => {
    if (reduce) {
      SplashScreen.hideAsync().catch(() => undefined)
      onDone()
      return
    }
    if (!started) return
    grow.set(withDelay(80, withTiming(1, { duration: 620, easing: EASE_OUT })))
    word.set(withDelay(650, withTiming(1, { duration: 500, easing: EASE_OUT })))
    layer.set(
      withDelay(
        1450,
        withTiming(0, { duration: 380, easing: Easing.in(Easing.quad) }, (finished) => {
          if (finished) scheduleOnRN(onDone)
        }),
      ),
    )
  }, [reduce, started, layer, word, grow, onDone])

  const layerStyle = useAnimatedStyle(() => ({
    opacity: layer.value,
    transform: [{ scale: 1 + (1 - layer.value) * 0.06 }],
  }))
  const owlStyle = useAnimatedStyle(() => ({ transform: [{ scale: grow.value }] }))
  const wordStyle = useAnimatedStyle(() => ({
    opacity: word.value,
    transform: [{ translateY: (1 - word.value) * 10 }],
  }))

  if (reduce) return null
  return (
    <Animated.View
      onLayout={() => {
        // Our first frame matches Android's splash exactly; swap instantly, then animate.
        SplashScreen.hideAsync()
          .catch(() => undefined)
          .finally(() => setTimeout(() => setStarted(true), 60))
      }}
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.layer, layerStyle]}
    >
      {/* Owl stays dead centre, where Android's own splash icon was, then grows. */}
      <Animated.View style={owlStyle}>
        <OwlMark intro play={started} size={OWL_H} />
      </Animated.View>
      <View style={styles.wordSlot}>
        <Animated.View style={[{ flexDirection: 'row' }, wordStyle]}>
          <Text style={[styles.word, { color: OWL.text }]}>Owl</Text>
          <Text style={[styles.word, { color: OWL.amber }]}>brake</Text>
        </Animated.View>
      </View>
    </Animated.View>
  )
}

const OWL_H = 140
// Android's splash draws the icon at 160dp with the owl's face filling ~45% of it (~74dp tall, measured on the emulator).
const START_SCALE = 74 / OWL_H

const styles = StyleSheet.create({
  layer: { alignItems: 'center', backgroundColor: OWL.bg, justifyContent: 'center', zIndex: 100 },
  wordSlot: { alignItems: 'center', left: 0, position: 'absolute', right: 0, top: '50%', marginTop: OWL_H / 2 + 22 },
  word: { fontFamily: FONT.heading, fontSize: 36, letterSpacing: -0.4 },
})
