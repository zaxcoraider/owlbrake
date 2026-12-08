import type { PropsWithChildren } from 'react'
import { Text, type TextProps, View } from 'react-native'

// Owlbrake design tokens (design.md). Dark first: tilt happens at night.
export const OWL = {
  amber: '#E8A33D',
  bg: '#0E1116',
  calm: '#3FBF9B',
  card: '#171B22',
  ember: '#E0604A',
  fog: '#8B9099',
  line: '#252B35',
  text: '#E9E7E2',
  violet: '#9C8CFF',
} as const

export const FONT = {
  heading: 'Fraunces_600SemiBold',
  headingItalic: 'Fraunces_400Regular_Italic',
} as const

/** Serif heading (Fraunces): human, not techy. */
export function Heading({ style, size = 28, ...props }: TextProps & { size?: number }) {
  return (
    <Text
      {...props}
      style={[{ color: OWL.text, fontFamily: FONT.heading, fontSize: size, lineHeight: size * 1.18 }, style]}
    />
  )
}

/** Numbers line up: tabular figures. */
export function Num({ style, ...props }: TextProps) {
  return <Text {...props} style={[{ fontVariant: ['tabular-nums'] }, style]} />
}

/** Small uppercase label. */
export function Label({ children, color = OWL.fog }: PropsWithChildren<{ color?: string }>) {
  return (
    <Text style={{ color, fontSize: 11, fontWeight: '600', letterSpacing: 1.2 }}>{String(children).toUpperCase()}</Text>
  )
}

/** "Data by CoinGecko API" attribution, required wherever market data shows. */
export function CoinGeckoCredit({ extra }: { extra?: string }) {
  return (
    <View className="items-center py-4">
      <Text style={{ color: OWL.fog, fontSize: 12 }}>Data by CoinGecko API{extra ? ` · ${extra}` : ''}</Text>
    </View>
  )
}

export function money(x: number): string {
  const abs = Math.abs(x)
  return `${x < 0 ? '−' : '+'}$${abs >= 100 ? abs.toFixed(0) : abs.toFixed(2)}`
}

export const tiltColor = (score: number) => (score >= 70 ? OWL.ember : score >= 40 ? OWL.amber : OWL.calm)
