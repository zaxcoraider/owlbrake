import { Children, type PropsWithChildren } from 'react'
import { Pressable, Text, type TextProps, View } from 'react-native'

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

/** Small sentence-case label: names a value, never shouts. */
export function Label({ children, color = OWL.fog }: PropsWithChildren<{ color?: string }>) {
  return <Text style={{ color, fontSize: 13, fontWeight: '500' }}>{children}</Text>
}

/** The one big title at the top of a tab (replaces the native header bar). */
export function ScreenTitle({ title, children }: PropsWithChildren<{ title: string }>) {
  return (
    <View style={{ gap: 6, paddingTop: 8 }}>
      <Heading size={34}>{title}</Heading>
      {children}
    </View>
  )
}

/** A titled group of rows on one surface, separated by hairlines (settings-style list). */
export function Group({ title, children, footer }: PropsWithChildren<{ title?: string; footer?: string }>) {
  const rows = Children.toArray(children)
  return (
    <View style={{ gap: 8 }}>
      {title ? (
        <Text style={{ color: OWL.fog, fontSize: 13, fontWeight: '500', paddingHorizontal: 4 }}>{title}</Text>
      ) : null}
      <View style={{ backgroundColor: OWL.card, borderRadius: 20, paddingHorizontal: 18 }}>
        {rows.map((row, i) => (
          <View key={i} style={{ borderTopColor: OWL.line, borderTopWidth: i ? 1 : 0, paddingVertical: 14 }}>
            {row}
          </View>
        ))}
      </View>
      {footer ? (
        <Text style={{ color: OWL.fog, fontSize: 12, lineHeight: 18, paddingHorizontal: 4 }}>{footer}</Text>
      ) : null}
    </View>
  )
}

/** Quiet secondary action: coloured text, big touch area, no button chrome. */
export function TextAction({
  children,
  color = OWL.calm,
  disabled,
  onPress,
}: PropsWithChildren<{ color?: string; disabled?: boolean; onPress: () => void }>) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={10}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: disabled ? 0.45 : pressed ? 0.6 : 1, paddingVertical: 6 })}
    >
      <Text style={{ color, fontSize: 15, fontWeight: '600' }}>{children}</Text>
    </Pressable>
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
