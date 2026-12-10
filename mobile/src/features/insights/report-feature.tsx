import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams } from 'expo-router'
import * as Sharing from 'expo-sharing'
import { Button } from 'heroui-native/button'
import { type ComponentRef, useRef, useState } from 'react'
import { Text, View } from 'react-native'
import { captureRef } from 'react-native-view-shot'

import UsageStats from '../../../modules/usage-stats'
import { fetchTrades } from '@/features/api/owlbrake-api'
import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { owlStore } from '@/features/core/data-access/owlbrake-storage'
import { SAMPLE_WALLET, useViewWallet } from '@/features/core/data-access/use-view-wallet'
import { weeklyReport, type WeeklyReport } from '@/features/insights/util/report'
import { checkPledge, now, PLEDGE_RULES } from '@/features/pledge/util/pledge'
import { Rise } from '@/features/ui/motion'
import { OwlMark } from '@/features/ui/owl-mark'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { FONT, Label, money, Num, OWL } from '@/features/ui/owl'
import { scrollPkgs } from '@/features/usage/data-access/apps'
import { buildSessions, minutesByApp } from '@/features/usage/util/sessions'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const fmtDay = (ms: number) => {
  const d = new Date(ms)
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`
}

function Line({
  label,
  value,
  color = OWL.text,
  note,
}: {
  label: string
  value: string
  color?: string
  note?: string
}) {
  return (
    <View style={{ borderBottomColor: OWL.line, borderBottomWidth: 1, gap: 2, paddingVertical: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: OWL.fog, fontSize: 14 }}>{label}</Text>
        <Num style={{ color, fontSize: 17, fontWeight: '700' }}>{value}</Num>
      </View>
      {note ? <Text style={{ color: OWL.fog, fontSize: 12 }}>{note}</Text> : null}
    </View>
  )
}

/** The card itself: also what gets turned into the share image. */
function Card({ r, pledge, isSample }: { r: WeeklyReport; pledge: string | null; isSample: boolean }) {
  return (
    <View style={{ backgroundColor: OWL.card, borderColor: OWL.line, borderRadius: 24, borderWidth: 1, padding: 24 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: OWL.text, fontFamily: FONT.heading, fontSize: 20 }}>Owlbrake</Text>
        <Label>{`${fmtDay(r.from)} – ${fmtDay(r.to)}`}</Label>
      </View>
      <Text style={{ color: OWL.fog, fontFamily: FONT.headingItalic, fontSize: 16, marginTop: 4 }}>
        {isSample ? 'Weekly report card (sample wallet)' : 'My weekly report card'}
      </Text>

      <View style={{ alignItems: 'center', paddingVertical: 20 }}>
        <Num style={{ color: r.pnl < 0 ? OWL.ember : OWL.calm, fontFamily: FONT.heading, fontSize: 52 }}>
          {money(r.pnl)}
        </Num>
        <Text style={{ color: OWL.fog }}>
          profit/loss on {r.closed} closed trade{r.closed === 1 ? '' : 's'} ({r.trades} trades in all)
        </Text>
      </View>

      <Line label="Win rate" value={r.winRate === null ? '–' : `${Math.round(r.winRate * 100)}%`} />
      <Line
        color={r.bestBlock && r.bestBlock.avg < 0 ? OWL.amber : OWL.calm}
        label={r.bestBlock && r.bestBlock.avg < 0 ? 'Least-bad hours' : 'Best hours'}
        note={r.bestBlock ? `${r.bestBlock.n} trades opened then` : 'Needs 3+ trades in two time blocks'}
        value={r.bestBlock ? `${r.bestBlock.label} · ${money(r.bestBlock.avg)} avg` : '–'}
      />
      <Line
        color={OWL.ember}
        label="Worst hours"
        note={r.worstBlock ? `${r.worstBlock.n} trades opened then` : undefined}
        value={r.worstBlock ? `${r.worstBlock.label} · ${money(r.worstBlock.avg)} avg` : '–'}
      />
      <Line
        color={r.revengeCostUsd ? OWL.ember : OWL.text}
        label="Cost of revenge buys"
        note="Buys within 15 min of a loss vs your other buys"
        value={
          r.revengeCostUsd === null
            ? 'not enough data'
            : r.revengeCostUsd === 0
              ? 'no extra cost'
              : money(-r.revengeCostUsd)
        }
      />
      {r.scrollMinutes !== null ? (
        <Line label="Telegram / X / Discord" value={`${(r.scrollMinutes / 60).toFixed(1)} h`} />
      ) : null}
      {pledge ? <Line color={OWL.violet} label="Pledge" value={pledge} /> : null}

      <Text style={{ color: OWL.fog, fontSize: 11, marginTop: 16, textAlign: 'center' }}>
        Data by CoinGecko API · pledges on Solana · owlbrake
      </Text>
    </View>
  )
}

export function ReportFeature() {
  const view = useViewWallet()
  const param = useLocalSearchParams<{ wallet?: string }>().wallet
  const address = param || view.address
  const isSample = address === SAMPLE_WALLET
  const isMine = !!view.account && address === view.account.address
  const { cluster } = useAppCluster()
  const ref = useRef<ComponentRef<typeof View>>(null)
  const [shareError, setShareError] = useState<string | null>(null)

  const q = useQuery({
    enabled: !!address,
    queryFn: async () => {
      const t = now()
      const res = await fetchTrades(address!, 8)
      let scrollMinutes: number | null = null
      // Phone time only belongs on the card of the user's own wallet.
      if (isMine && UsageStats.hasPermission()) {
        const from = t - 7 * 86_400_000
        const events = await UsageStats.getEvents(from, t, scrollPkgs(owlStore.getOffPkgs()))
        scrollMinutes = Object.values(minutesByApp(buildSessions(events, t), from, t)).reduce((a, b) => a + b, 0)
      }
      const open = owlStore
        .getPledges()
        .filter((p) => p.wallet === address && p.cluster === cluster.id)
        .sort((a, b) => b.start - a.start)[0]
      let pledge: string | null = null
      if (open) {
        const title = PLEDGE_RULES.find((r) => r.id === open.rule)?.title ?? open.rule
        const c = open.result ? null : checkPledge(open, res.trades, t)
        pledge = open.result
          ? `${title}: ${open.result.kept ? 'kept ✓' : 'broken'}`
          : `${title}: ${c?.status === 'broken' ? 'broken' : `day ${c?.dayNumber}, kept`}`
      }
      return { pledge, report: weeklyReport(res.trades, { now: t, scrollMinutes }) }
    },
    queryKey: ['owlbrake', 'report', address, isMine, cluster.id],
  })

  async function share() {
    setShareError(null)
    try {
      // view-shot's types predate RN's new element type; at runtime the host view ref is exactly what it needs.
      const view = ref.current
      if (!view) return
      const uri = await captureRef(view as unknown as Parameters<typeof captureRef>[0], {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      })
      await Sharing.shareAsync(uri, { dialogTitle: 'Share your report card', mimeType: 'image/png' })
    } catch {
      setShareError('Could not create the image. Try again.')
    }
  }

  return (
    <ShellUiPage>
      {q.isLoading ? (
        <Rise className="items-center gap-4 py-12">
          <OwlMark size={72} />
          <Text style={{ color: OWL.fog }}>Building your week…</Text>
        </Rise>
      ) : q.error ? (
        <Text style={{ color: OWL.ember }}>Couldn&apos;t load this week&apos;s trades. Try again in a minute.</Text>
      ) : q.data ? (
        <>
          <Rise>
            <View collapsable={false} ref={ref} style={{ backgroundColor: OWL.bg, padding: 4 }}>
              <Card isSample={isSample} pledge={q.data.pledge} r={q.data.report} />
            </View>
          </Rise>
          <Button onPress={() => void share()}>Share image</Button>
          {shareError ? <Text style={{ color: OWL.ember }}>{shareError}</Text> : null}
          <Text style={{ color: OWL.fog, fontSize: 12, textAlign: 'center' }}>
            The image shows totals only: no wallet address, no app names beyond the three above.
          </Text>
        </>
      ) : null}
    </ShellUiPage>
  )
}
