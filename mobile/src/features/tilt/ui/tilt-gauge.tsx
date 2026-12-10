import { useEffect } from 'react'
import { Text, View } from 'react-native'
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg'

import { EASE_OUT, useCountUp } from '@/features/ui/motion'
import { FONT, OWL, tiltColor } from '@/features/ui/owl'

const APath = Animated.createAnimatedComponent(Path)
const ACircle = Animated.createAnimatedComponent(Circle)

const W = 260
const R = 108
const CX = W / 2
const CY = 128
const STROKE = 18

const ARC_LEN = Math.PI * R

/** Point on the half circle for a 0–100 value (0 = left, 100 = right). */
function point(v: number) {
  'worklet'
  const a = Math.PI * (1 - v / 100)
  return { x: CX + R * Math.cos(a), y: CY - R * Math.sin(a) }
}

function arc(from: number, to: number) {
  const a = point(from)
  const b = point(to)
  return `M ${a.x} ${a.y} A ${R} ${R} 0 0 1 ${b.x} ${b.y}`
}

/** Half-circle tilt gauge: green → amber → ember. The arc sweeps and the number counts up
 *  when the score changes; at 70+ the gauge breathes slowly (a calm warning, not an alarm). */
export function TiltGauge({ score, label }: { score: number | null; label: string }) {
  const s = score ?? 0
  const reduce = useReducedMotion()
  const color = tiltColor(s)
  const shown = useCountUp(s, 900)
  const v = useSharedValue(reduce ? s : 0)
  const glow = useSharedValue(0)

  useEffect(() => {
    v.value = reduce ? s : withTiming(s, { duration: 900, easing: EASE_OUT })
  }, [s, reduce, v])

  useEffect(() => {
    if (s >= 70 && !reduce) {
      glow.value = withRepeat(
        withSequence(
          withTiming(0.35, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.08, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
      )
    } else {
      cancelAnimation(glow)
      glow.value = withTiming(0, { duration: 300 })
    }
  }, [s, reduce, glow])

  const fillProps = useAnimatedProps(() => ({
    opacity: v.value < 0.5 ? 0 : 1,
    strokeDashoffset: ARC_LEN * (1 - v.value / 100),
  }))
  const dotProps = useAnimatedProps(() => {
    const p = point(Math.max(0.5, Math.min(99.5, v.value)))
    return { cx: p.x, cy: p.y }
  })
  const glowProps = useAnimatedProps(() => ({ opacity: glow.value }))

  return (
    <View
      accessibilityLabel={`Tilt ${score === null ? 'unknown' : s} of 100, ${label}`}
      style={{ alignItems: 'center' }}
    >
      <Svg height={CY + STROKE} width={W}>
        <Defs>
          <LinearGradient id="tilt" x1="0" x2="1" y1="0" y2="0">
            <Stop offset="0" stopColor={OWL.calm} />
            <Stop offset="0.55" stopColor={OWL.amber} />
            <Stop offset="1" stopColor={OWL.ember} />
          </LinearGradient>
        </Defs>
        <APath
          animatedProps={glowProps}
          d={arc(0, 100)}
          fill="none"
          opacity={0}
          stroke={OWL.ember}
          strokeLinecap="round"
          strokeWidth={STROKE + 14}
        />
        <Path
          d={arc(0, 100)}
          fill="none"
          opacity={0.18}
          stroke="url(#tilt)"
          strokeLinecap="round"
          strokeWidth={STROKE}
        />
        <APath
          animatedProps={fillProps}
          d={arc(0, 100)}
          fill="none"
          stroke="url(#tilt)"
          strokeDasharray={`${ARC_LEN} ${ARC_LEN}`}
          strokeLinecap="round"
          strokeWidth={STROKE}
        />
        <ACircle
          animatedProps={dotProps}
          cx={point(0.5).x}
          cy={point(0.5).y}
          fill={OWL.bg}
          r={9}
          stroke={color}
          strokeWidth={4}
        />
      </Svg>
      <View style={{ alignItems: 'center', marginTop: -70 }}>
        <Text style={{ color, fontFamily: FONT.heading, fontSize: 56, fontVariant: ['tabular-nums'], lineHeight: 62 }}>
          {score === null ? '–' : shown}
        </Text>
        <Text style={{ color: OWL.fog, fontSize: 15 }}>{label.charAt(0).toUpperCase() + label.slice(1)}</Text>
      </View>
    </View>
  )
}
