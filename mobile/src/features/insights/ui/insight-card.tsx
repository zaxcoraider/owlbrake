import { Card } from 'heroui-native/card'
import { Text, View } from 'react-native'

import { type Insight, money } from '@/features/insights/util/insights'
import { GrowBar } from '@/features/ui/motion'
import { FONT, OWL } from '@/features/ui/owl'

const CALM = OWL.calm
const EMBER = OWL.ember
const AMBER = OWL.amber
const MUTED = OWL.fog

const verdictColor = (i: Insight) =>
  i.verdict === 'worse' ? EMBER : i.verdict === 'better' ? CALM : i.verdict === 'same' ? AMBER : MUTED

/** Two horizontal bars on one scale: this group vs the rest (average PnL). Zero line in the middle. */
function CompareBars({ insight }: { insight: Insight }) {
  const g = insight.group!
  const r = insight.rest!
  const max = Math.max(Math.abs(g.avgPnl), Math.abs(r.avgPnl), 0.01)
  const row = (label: string, value: number, n: number) => (
    <View className="gap-1" key={label}>
      <View className="flex-row justify-between">
        <Text className="text-xs text-foreground/70">
          {label} · {n}
        </Text>
        <Text className="text-xs font-semibold text-foreground">{money(value)}</Text>
      </View>
      <View style={{ backgroundColor: 'rgba(156,163,175,0.2)', borderRadius: 4, flexDirection: 'row', height: 8 }}>
        <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'flex-end' }}>
          {value < 0 ? <GrowBar color={EMBER} pct={(Math.abs(value) / max) * 100} /> : null}
        </View>
        <View style={{ backgroundColor: 'rgba(156,163,175,0.8)', height: 8, width: 1 }} />
        <View style={{ flex: 1, flexDirection: 'row' }}>
          {value > 0 ? <GrowBar color={CALM} pct={(value / max) * 100} /> : null}
        </View>
      </View>
    </View>
  )
  return (
    <View className="gap-2">
      {row(g.label, g.avgPnl, g.n)}
      {row(r.label, r.avgPnl, r.n)}
    </View>
  )
}

/** Small column chart: average PnL by 4-hour block of the day. */
function HourBars({ bars }: { bars: NonNullable<Insight['bars']> }) {
  const max = Math.max(...bars.map((b) => Math.abs(b.value)), 0.01)
  return (
    <View className="gap-1">
      <View className="h-16 flex-row items-center gap-1">
        {bars.map((b) => (
          <View className="h-full flex-1" key={b.label}>
            <View className="flex-1 justify-end">
              {b.value > 0 ? (
                <View style={{ backgroundColor: CALM, borderRadius: 3, height: `${(b.value / max) * 100}%` }} />
              ) : null}
            </View>
            <View className="h-px bg-foreground/40" />
            <View className="flex-1">
              {b.value < 0 ? (
                <View style={{ backgroundColor: EMBER, borderRadius: 3, height: `${(-b.value / max) * 100}%` }} />
              ) : null}
            </View>
          </View>
        ))}
      </View>
      <View className="flex-row gap-1">
        {bars.map((b) => (
          <Text className="flex-1 text-center text-[10px] text-foreground/60" key={b.label}>
            {b.label}
          </Text>
        ))}
      </View>
    </View>
  )
}

export function InsightCard({ insight }: { insight: Insight }) {
  const color = verdictColor(insight)
  const proven = insight.status === 'ok'
  return (
    <Card className="gap-3 p-5" style={{ borderRadius: 24 }}>
      <View className="flex-row items-center gap-2">
        <View style={{ backgroundColor: color, borderRadius: 999, height: 8, width: 8 }} />
        <Text style={{ color, fontSize: 13, fontWeight: '600' }}>
          {!proven
            ? 'Not enough data yet'
            : insight.verdict === 'worse'
              ? 'Costing you'
              : insight.verdict === 'better'
                ? 'Working for you'
                : 'No real difference'}
        </Text>
        <Text style={{ color: OWL.fog, fontSize: 13 }}>
          {insight.source === 'phone'
            ? 'from your phone and trades'
            : insight.source === 'market'
              ? 'from your trades and CoinGecko liquidity'
              : 'from your trades'}
        </Text>
      </View>
      <Text
        style={
          proven
            ? { color: OWL.text, fontFamily: FONT.heading, fontSize: 22, lineHeight: 28 }
            : { color: OWL.fog, fontSize: 16, fontWeight: '600', lineHeight: 22 }
        }
      >
        {insight.title}
      </Text>
      <Text style={{ color: OWL.fog, fontSize: 13, lineHeight: 19 }}>{insight.proof}</Text>
      {proven && insight.group && insight.rest ? <CompareBars insight={insight} /> : null}
      {proven && insight.bars ? <HourBars bars={insight.bars} /> : null}
    </Card>
  )
}
