// Owlbrake motion kit. Calm, short, never in the way:
// - entrances 300–450 ms, small distances, gentle easing
// - everything respects Android "Remove animations" (ReduceMotion.System / useReducedMotion)
import { type PropsWithChildren, useEffect, useState } from 'react'
import { Pressable, type PressableProps, type StyleProp, View, type ViewStyle } from 'react-native'
import Animated, {
  Easing,
  FadeInDown,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

export const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1) // soft "settle" curve

/** Rises a little and fades in. Use `index` to stagger a list of cards. */
export function Rise({
  children,
  className,
  index = 0,
  style,
}: PropsWithChildren<{ className?: string; index?: number; style?: StyleProp<ViewStyle> }>) {
  return (
    <Animated.View
      entering={FadeInDown.duration(420)
        .delay(60 + index * 70)
        .easing(EASE_OUT)
        .withInitialValues({ transform: [{ translateY: 14 }] })
        .reduceMotion(ReduceMotion.System)}
      style={style}
    >
      {className ? <View className={className}>{children}</View> : children}
    </Animated.View>
  )
}

/** Pressable that dips to 97% while held: tactile without haptics. */
export function PressScale({ children, style, ...props }: PressableProps & { style?: StyleProp<ViewStyle> }) {
  const reduce = useReducedMotion()
  const s = useSharedValue(1)
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }))
  return (
    <Pressable
      {...props}
      onPressIn={(e) => {
        if (!reduce) s.set(withTiming(0.97, { duration: 90 }))
        props.onPressIn?.(e)
      }}
      onPressOut={(e) => {
        s.set(withTiming(1, { duration: 160, easing: EASE_OUT }))
        props.onPressOut?.(e)
      }}
    >
      <Animated.View style={[style, a]}>{children as React.ReactNode}</Animated.View>
    </Pressable>
  )
}

/** Counts a number from its previous value to `value` (JS-side, ~60fps, cheap for one number). */
export function useCountUp(value: number, duration = 700): number {
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (reduce) return
    let raf = 0
    const from = shown
    const t0 = Date.now()
    const tick = () => {
      const p = Math.min(1, (Date.now() - t0) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setShown(Math.round(from + (value - from) * eased))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- animate only when the target changes
  }, [value, duration, reduce])
  return reduce ? value : shown
}
