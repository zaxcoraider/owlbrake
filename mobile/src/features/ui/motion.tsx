// Owlbrake motion kit. Calm, short, never in the way:
// - entrances 300–450 ms, small distances, gentle easing
// - everything respects Android "Remove animations" (ReduceMotion.System / useReducedMotion)
import { type PropsWithChildren, useEffect, useState } from 'react'
import { Pressable, type PressableProps, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg'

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

/** A bar that grows from 0 to `pct`% of its track (direction comes from the parent's layout). */
export function GrowBar({ pct, color, delay = 150 }: { pct: number; color: string; delay?: number }) {
  const reduce = useReducedMotion()
  const w = useSharedValue(reduce ? pct : 0)
  useEffect(() => {
    w.set(reduce ? pct : withDelay(delay, withTiming(pct, { duration: 700, easing: EASE_OUT })))
  }, [pct, reduce, delay, w])
  const a = useAnimatedStyle(() => ({ width: `${w.value}%` }))
  return <Animated.View style={[{ backgroundColor: color, borderRadius: 4, height: 8 }, a]} />
}

/**
 * Living background: two soft glows drifting slowly behind the content (20–26 s loops).
 * Changing `color` cross-fades to the new mood (calm green / amber / ember).
 */
export function AmbientGlow({ color }: { color: string }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View
        entering={FadeIn.duration(900).reduceMotion(ReduceMotion.System)}
        exiting={FadeOut.duration(900).reduceMotion(ReduceMotion.System)}
        key={color}
        style={StyleSheet.absoluteFill}
      >
        <Drift color={color} dx={40} dy={30} ms={20000} opacity={0.22} size={520} x={-140} y={-120} />
        <Drift color={color} dx={-50} dy={-40} ms={26000} opacity={0.12} size={600} x={120} y={420} />
      </Animated.View>
    </View>
  )
}

function Drift(p: {
  color: string
  size: number
  x: number
  y: number
  dx: number
  dy: number
  ms: number
  opacity: number
}) {
  const reduce = useReducedMotion()
  const t = useSharedValue(0)
  useEffect(() => {
    if (reduce) return
    t.set(withRepeat(withTiming(1, { duration: p.ms, easing: Easing.inOut(Easing.sin) }), -1, true))
  }, [reduce, t, p.ms])
  const a = useAnimatedStyle(() => ({
    transform: [
      { translateX: p.x + p.dx * t.value },
      { translateY: p.y + p.dy * t.value },
      { scale: 1 + 0.08 * t.value },
    ],
  }))
  const id = `glow${p.size}`
  return (
    <Animated.View style={[{ height: p.size, position: 'absolute', width: p.size }, a]}>
      <Svg height={p.size} width={p.size}>
        <Defs>
          <RadialGradient cx="50%" cy="50%" id={id} r="50%">
            <Stop offset="0" stopColor={p.color} stopOpacity={p.opacity} />
            <Stop offset="1" stopColor={p.color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect fill={`url(#${id})`} height={p.size} width={p.size} />
      </Svg>
    </Animated.View>
  )
}

/** A small burst of sparks from the centre of its parent (celebrations). Plays once. */
export function Sparks({ colors, count = 14 }: { colors: string[]; count?: number }) {
  const reduce = useReducedMotion()
  if (reduce) return null
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      {Array.from({ length: count }, (_, i) => (
        <Spark
          angle={(i / count) * Math.PI * 2 + (i % 2 ? 0.2 : 0)}
          color={colors[i % colors.length]}
          dist={60 + (i % 3) * 22}
          key={i}
        />
      ))}
    </View>
  )
}

function Spark({ angle, dist, color }: { angle: number; dist: number; color: string }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.set(withTiming(1, { duration: 750, easing: EASE_OUT }))
  }, [t])
  const a = useAnimatedStyle(() => ({
    opacity: t.value < 0.6 ? 1 : 1 - (t.value - 0.6) / 0.4,
    transform: [
      { translateX: Math.cos(angle) * dist * t.value },
      { translateY: Math.sin(angle) * dist * t.value },
      { scale: 1 - 0.5 * t.value },
    ],
  }))
  return (
    <Animated.View
      style={[{ backgroundColor: color, borderRadius: 999, height: 7, position: 'absolute', width: 7 }, a]}
    />
  )
}
