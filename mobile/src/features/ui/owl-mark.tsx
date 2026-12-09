// The Owlbrake owl, drawn live so it can move: it blinks now and then, and the brake bar
// slides in on first show. Same geometry as brand/owlbrake-mark.svg (box 230,256 → 564×502).
import { useEffect } from 'react'
import Animated, {
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg'

import { EASE_OUT } from '@/features/ui/motion'
import { OWL } from '@/features/ui/owl'

const AEllipse = Animated.createAnimatedComponent(Ellipse)
const ARect = Animated.createAnimatedComponent(Rect)

const BOX = { h: 502, w: 564, x: 230, y: 256 }
const BAR = { w: 392, x: 316 }

/** Animated owl. `blink`: blink every few seconds. `size` is the rendered height. */
export function OwlMark({
  size = 96,
  blink = true,
  intro = false,
  play = true,
}: {
  size?: number
  blink?: boolean
  /** Splash style: starts fully drawn (like the static icon), blinks once, squeezes the bar. */
  intro?: boolean
  /** Hold still until true. */
  play?: boolean
}) {
  const reduce = useReducedMotion()
  const lid = useSharedValue(1) // pupil vertical scale: 1 open, ~0.1 closed
  const bar = useSharedValue(reduce || intro ? 1 : 0) // brake bar width 0 → 1

  useEffect(() => {
    if (reduce || !play) return
    bar.set(
      intro
        ? // a quick "brake" squeeze right after the blink
          withDelay(
            900,
            withSequence(withTiming(0.55, { duration: 170 }), withTiming(1, { duration: 360, easing: EASE_OUT })),
          )
        : withDelay(250, withTiming(1, { duration: 650, easing: EASE_OUT })),
    )
    if (intro) {
      // one blink as it wakes up (eyes start open, matching Android's static splash icon)
      lid.set(withDelay(700, withSequence(withTiming(0.1, { duration: 90 }), withTiming(1, { duration: 150 }))))
    } else if (blink) {
      lid.set(
        withDelay(
          900,
          withRepeat(
            withSequence(
              withTiming(0.1, { duration: 90 }),
              withTiming(1, { duration: 140 }),
              withDelay(3600, withTiming(1, { duration: 0 })),
            ),
            -1,
          ),
        ),
      )
    }
  }, [reduce, play, blink, intro, bar, lid])

  const pupilProps = useAnimatedProps(() => ({ ry: 34 * lid.value }))
  const barProps = useAnimatedProps(() => {
    const w = BAR.w * bar.value
    return { width: w, x: BAR.x + (BAR.w - w) / 2 }
  })

  return (
    <Svg height={size} viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`} width={(size * BOX.w) / BOX.h}>
      <G fill="none" stroke={OWL.calm} strokeLinecap="round">
        <Path d="M312 298 L392 332" strokeWidth={40} />
        <Path d="M712 298 L632 332" strokeWidth={40} />
        <Circle cx={392} cy={452} r={118} strokeWidth={44} />
        <Circle cx={632} cy={452} r={118} strokeWidth={44} />
      </G>
      <AEllipse animatedProps={pupilProps} cx={392} cy={452} fill={OWL.text} rx={34} ry={34} />
      <AEllipse animatedProps={pupilProps} cx={632} cy={452} fill={OWL.text} rx={34} ry={34} />
      <Path d="M482 560 L542 560 L512 618 Z" fill={OWL.amber} />
      <ARect animatedProps={barProps} fill={OWL.amber} height={48} rx={24} width={BAR.w} x={BAR.x} y={688} />
    </Svg>
  )
}
