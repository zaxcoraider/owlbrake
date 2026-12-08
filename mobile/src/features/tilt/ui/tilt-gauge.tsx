import { Text, View } from 'react-native'
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg'

import { FONT, OWL, tiltColor } from '@/features/ui/owl'

const W = 260
const R = 108
const CX = W / 2
const CY = 128
const STROKE = 18

/** Point on the half circle for a 0–100 value (0 = left, 100 = right). */
function point(v: number) {
  const a = Math.PI * (1 - v / 100)
  return { x: CX + R * Math.cos(a), y: CY - R * Math.sin(a) }
}

function arc(from: number, to: number) {
  const a = point(from)
  const b = point(to)
  return `M ${a.x} ${a.y} A ${R} ${R} 0 0 1 ${b.x} ${b.y}`
}

/** Half-circle tilt gauge: green → amber → ember, with a dot at the score. */
export function TiltGauge({ score, label }: { score: number | null; label: string }) {
  const s = score ?? 0
  const dot = point(Math.max(0.5, Math.min(99.5, s)))
  const color = tiltColor(s)
  return (
    <View style={{ alignItems: 'center' }}>
      <Svg height={CY + STROKE} width={W}>
        <Defs>
          <LinearGradient id="tilt" x1="0" x2="1" y1="0" y2="0">
            <Stop offset="0" stopColor={OWL.calm} />
            <Stop offset="0.55" stopColor={OWL.amber} />
            <Stop offset="1" stopColor={OWL.ember} />
          </LinearGradient>
        </Defs>
        <Path
          d={arc(0, 100)}
          fill="none"
          opacity={0.18}
          stroke="url(#tilt)"
          strokeLinecap="round"
          strokeWidth={STROKE}
        />
        {s > 0 ? (
          <Path d={arc(0, Math.max(1, s))} fill="none" stroke="url(#tilt)" strokeLinecap="round" strokeWidth={STROKE} />
        ) : null}
        <Circle cx={dot.x} cy={dot.y} fill={OWL.bg} r={9} stroke={color} strokeWidth={4} />
      </Svg>
      <View style={{ alignItems: 'center', marginTop: -70 }}>
        <Text style={{ color, fontFamily: FONT.heading, fontSize: 56, fontVariant: ['tabular-nums'], lineHeight: 62 }}>
          {score === null ? '–' : s}
        </Text>
        <Text style={{ color: OWL.fog, fontSize: 13, letterSpacing: 1.2 }}>{label.toUpperCase()}</Text>
      </View>
    </View>
  )
}
