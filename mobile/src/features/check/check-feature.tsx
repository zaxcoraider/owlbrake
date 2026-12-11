import Ionicons from '@expo/vector-icons/Ionicons'
import { useQuery } from '@tanstack/react-query'
import * as Clipboard from 'expo-clipboard'
import * as Notifications from 'expo-notifications'
import { Button } from 'heroui-native/button'
import { useCallback, useState } from 'react'
import { Text, TextInput, View } from 'react-native'

import { fetchTokenCheck, type RiskLevel, type TokenCheckResponse } from '@/features/api/owlbrake-api'
import { QrScanner } from '@/features/check/ui/qr-scanner'
import { extractAddress, brakeVerdict, type Brake } from '@/features/check/util/brake'
import { owlStore } from '@/features/core/data-access/owlbrake-storage'
import { useViewWallet } from '@/features/core/data-access/use-view-wallet'
import { useInsights } from '@/features/insights/data-access/use-insights'
import { TINY_LIQUIDITY_USD, type Insight } from '@/features/insights/util/insights'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { runTiltCheck, setupNotifications, TILT_CHANNEL } from '@/features/tilt/data-access/tilt-check'
import { Rise } from '@/features/ui/motion'
import { OwlMark } from '@/features/ui/owl-mark'
import { CoinGeckoCredit, FONT, Heading, Label, Num, OWL, TextAction } from '@/features/ui/owl'
import { Toast } from '@/features/ui/toast'

const LEVEL_COLOR: Record<RiskLevel, string> = { high: OWL.ember, low: OWL.calm, medium: OWL.amber }
const VERDICT_COLOR: Record<Brake['verdict'], string> = { brake: OWL.ember, clear: OWL.calm, slow: OWL.amber }
const VERDICT_ICON = { brake: 'hand-left', clear: 'checkmark-circle', slow: 'speedometer' } as const
const TILT_FRESH_MS = 10 * 60_000
const WAIT_MIN = 30

const usd = (x: number | null) =>
  x === null
    ? '–'
    : x >= 1_000_000
      ? `$${(x / 1_000_000).toFixed(1)}M`
      : x >= 1_000
        ? `$${Math.round(x / 1_000)}k`
        : x >= 1
          ? `$${x.toFixed(2)}`
          : `$${x.toPrecision(3)}`
const pct = (x: number | null) => (x === null ? '–' : `${x >= 0 ? '+' : '−'}${Math.abs(Math.round(x))}%`)
const hhmm = (ms: number) => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

function poolAge(iso: string | null): string {
  if (!iso) return '–'
  const h = (Date.now() - Date.parse(iso)) / 3_600_000
  if (!Number.isFinite(h) || h < 0) return '–'
  return h < 1 ? `${Math.max(1, Math.round(h * 60))}m` : h < 48 ? `${Math.round(h)}h` : `${Math.round(h / 24)}d`
}

/** The user's state right now: a recent tilt score, or a fresh check (1 small request). */
function useTiltNow(wallet: string | null, usePhone: boolean) {
  return useQuery({
    enabled: !!wallet,
    queryFn: async () => {
      const last = owlStore.getLastTilt()
      if (last && Date.now() - last.at < TILT_FRESH_MS) return last
      return { ...(await runTiltCheck(wallet!, { notify: false, usePhone })), at: Date.now() }
    },
    queryKey: ['owlbrake', 'tilt-now', wallet, usePhone],
    retry: 0,
    staleTime: 60_000,
  })
}

function groupOf(insights: Insight[] | undefined, id: Insight['id']) {
  const i = insights?.find((x) => x.id === id)
  if (!i || i.status !== 'ok' || !i.group || !i.rest) return null
  return { avg: i.group.avgPnl, n: i.group.n, rest: i.rest.avgPnl }
}

function Stat({ label, value, color = OWL.text }: { label: string; value: string; color?: string }) {
  return (
    <View style={{ flexBasis: '30%', flexGrow: 1, gap: 2 }}>
      <Num style={{ color, fontSize: 17, fontWeight: '600' }}>{value}</Num>
      <Label>{label}</Label>
    </View>
  )
}

function Bullet({ color, text, icon = 'ellipse' }: { color: string; text: string; icon?: 'ellipse' | 'checkmark' }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <Ionicons color={color} name={icon} size={icon === 'ellipse' ? 9 : 14} style={{ marginTop: icon === 'ellipse' ? 7 : 3 }} />
      <Text style={{ color: OWL.text, flex: 1, fontSize: 15, lineHeight: 22 }}>{text}</Text>
    </View>
  )
}

function Result({
  data,
  brake,
  recordLoading,
  onWait,
}: {
  data: TokenCheckResponse
  brake: Brake
  recordLoading: boolean
  onWait: () => void
}) {
  const t = data.token
  const color = VERDICT_COLOR[brake.verdict]
  return (
    <>
      <Rise>
        <View style={{ backgroundColor: OWL.card, borderColor: color, borderRadius: 24, borderWidth: 1, gap: 10, padding: 20 }}>
          <View style={{ alignItems: 'center', flexDirection: 'row', gap: 10 }}>
            <Ionicons color={color} name={VERDICT_ICON[brake.verdict]} size={26} />
            <Heading size={26} style={{ color }}>
              {brake.title}
            </Heading>
          </View>
          <Text style={{ color: OWL.text, fontSize: 16, lineHeight: 23 }}>{brake.line}</Text>
          {brake.verdict !== 'clear' ? (
            <Button onPress={onWait} variant={brake.verdict === 'brake' ? 'primary' : 'outline'}>
              {`Wait ${WAIT_MIN} min and remind me`}
            </Button>
          ) : null}
        </View>
      </Rise>

      <Rise index={1}>
        <View style={{ gap: 10 }}>
          <Text style={{ color: OWL.text, fontFamily: FONT.heading, fontSize: 20, paddingHorizontal: 4 }}>You, right now</Text>
          <View style={{ backgroundColor: OWL.card, borderRadius: 20, gap: 10, padding: 18 }}>
            {brake.you.length ? (
              brake.you.map((x) => <Bullet color={OWL.amber} key={x} text={x} />)
            ) : (
              <Bullet color={OWL.calm} icon="checkmark" text="Calm: no warning signs in your last 2 hours" />
            )}
            {recordLoading ? (
              <Text style={{ color: OWL.fog, fontSize: 13 }}>Loading your 90-day track record…</Text>
            ) : null}
          </View>
        </View>
      </Rise>

      <Rise index={2}>
        <View style={{ gap: 10 }}>
          <View style={{ alignItems: 'center', flexDirection: 'row', gap: 10, paddingHorizontal: 4 }}>
            <Text style={{ color: OWL.text, flex: 1, fontFamily: FONT.heading, fontSize: 20 }} numberOfLines={1}>
              {t.symbol ? `$${t.symbol}` : 'The token'}
              <Text style={{ color: LEVEL_COLOR[data.risk.level], fontFamily: undefined, fontSize: 14 }}>
                {`  ${data.risk.level} risk`}
              </Text>
            </Text>
          </View>
          <View style={{ backgroundColor: OWL.card, borderRadius: 20, gap: 10, padding: 18 }}>
            {data.risk.flags.map((f) => (
              <Bullet color={LEVEL_COLOR[f.level]} key={f.id} text={f.text} />
            ))}
            {data.risk.good.map((g) => (
              <Bullet color={OWL.calm} icon="checkmark" key={g} text={g} />
            ))}
            <View style={{ borderTopColor: OWL.line, borderTopWidth: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 14, paddingTop: 14 }}>
              <Stat label="Price" value={usd(t.priceUsd)} />
              <Stat label="Liquidity" value={usd(t.liquidityUsd)} />
              <Stat label="24h volume" value={usd(t.volume24hUsd)} />
              <Stat color={(t.change1hPct ?? 0) < 0 ? OWL.ember : OWL.calm} label="1h change" value={pct(t.change1hPct)} />
              <Stat color={(t.change24hPct ?? 0) < 0 ? OWL.ember : OWL.calm} label="24h change" value={pct(t.change24hPct)} />
              <Stat label="Pool age" value={poolAge(t.poolCreatedAt)} />
            </View>
          </View>
        </View>
      </Rise>
      <Text style={{ color: OWL.fog, fontSize: 12, lineHeight: 18, textAlign: 'center' }}>
        Not financial advice. Owlbrake describes the token and your habits; the choice stays yours.
      </Text>
    </>
  )
}

export function CheckFeature() {
  const { account, address: wallet, isSample } = useViewWallet()
  const usePhone = !!account && !isSample
  const [text, setText] = useState('')
  const [address, setAddress] = useState<string | null>(null)
  const [inputError, setInputError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; tone: 'error' | 'info' } | null>(null)
  const hideToast = useCallback(() => setToast(null), [])
  const [scanning, setScanning] = useState(false)

  const check = useQuery({
    enabled: !!address,
    queryFn: () => fetchTokenCheck(address!),
    queryKey: ['owlbrake', 'token-check', address],
    retry: 0,
    staleTime: 60_000,
  })
  const tilt = useTiltNow(address ? wallet : null, usePhone)
  const insights = useInsights(address ? wallet : null, usePhone)

  function submit(value = text) {
    const a = extractAddress(value)
    if (!a) {
      setInputError('Paste a Solana token address or a pump.fun / GeckoTerminal / DEX link.')
      return
    }
    setInputError(null)
    setText(a)
    setAddress(a)
  }

  async function paste() {
    const s = await Clipboard.getStringAsync().catch(() => '')
    if (!s) {
      setInputError('Your clipboard is empty. Copy a token address first.')
      return
    }
    setText(s)
    submit(s)
  }

  async function waitAndRemind(symbol: string | null) {
    try {
      if (!(await setupNotifications())) {
        setToast({ message: 'Turn on notifications for Owlbrake to get the reminder.', tone: 'error' })
        return
      }
      await Notifications.scheduleNotificationAsync({
        content: {
          body: `Still want ${symbol ? `$${symbol}` : 'that token'}? Check it again with a cooler head.`,
          title: `${WAIT_MIN} minutes are up`,
        },
        trigger: {
          channelId: TILT_CHANNEL,
          seconds: WAIT_MIN * 60,
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        },
      })
      setToast({ message: `Good call. Owlbrake will remind you at ${hhmm(Date.now() + WAIT_MIN * 60_000)}.`, tone: 'info' })
    } catch {
      setToast({ message: 'Could not set the reminder. Try again.', tone: 'error' })
    }
  }

  const data = check.data
  const brake = data
    ? brakeVerdict({
        hour: new Date().getHours(),
        isTiny: data.token.liquidityUsd !== null && data.token.liquidityUsd < TINY_LIQUIDITY_USD,
        record: {
          lateNight: groupOf(insights.data?.insights, 'late_night'),
          tiny: groupOf(insights.data?.insights, 'tiny_tokens'),
        },
        risk: data.risk,
        tilt: tilt.data
          ? {
              reasons: [...tilt.data.parts].sort((a, b) => b.points - a.points).map((p) => p.reason),
              score: tilt.data.score,
            }
          : null,
      })
    : null

  return (
    <View style={{ flex: 1 }}>
      <ShellUiPage>
        <View style={{ gap: 6, paddingTop: 4 }}>
          <Heading size={30}>Check before you buy</Heading>
          <Text style={{ color: OWL.fog, fontSize: 15, lineHeight: 22 }}>
            Scan or paste a token. Owlbrake puts the token&apos;s risk next to how you&apos;re trading right now.
          </Text>
        </View>

        <View style={{ gap: 10 }}>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            onChangeText={setText}
            onSubmitEditing={() => submit()}
            placeholder="Token address or link"
            placeholderTextColor={OWL.fog}
            returnKeyType="search"
            style={{
              backgroundColor: OWL.card,
              borderColor: inputError ? OWL.ember : OWL.line,
              borderRadius: 16,
              borderWidth: 1,
              color: OWL.text,
              fontSize: 15,
              paddingHorizontal: 16,
              paddingVertical: 14,
            }}
            value={text}
          />
          {inputError ? <Text style={{ color: OWL.ember }}>{inputError}</Text> : null}
          <View style={{ alignItems: 'center', flexDirection: 'row', gap: 16 }}>
            <View style={{ flex: 1 }}>
              <Button isDisabled={!text.trim() || check.isFetching} onPress={() => submit()}>
                Check token
              </Button>
            </View>
            <TextAction onPress={() => setScanning(true)}>Scan</TextAction>
            <TextAction onPress={() => void paste()}>Paste</TextAction>
          </View>
        </View>

        {check.isFetching && !data ? (
          <Rise className="items-center gap-4 py-8">
            <OwlMark size={64} />
            <Text style={{ color: OWL.fog }}>Asking CoinGecko about this token…</Text>
          </Rise>
        ) : check.error ? (
          <Text style={{ color: OWL.ember, fontSize: 15, lineHeight: 22 }}>{check.error.message}</Text>
        ) : data && brake ? (
          <Result
            brake={brake}
            data={data}
            onWait={() => void waitAndRemind(data.token.symbol)}
            recordLoading={insights.isLoading}
          />
        ) : (
          <View style={{ gap: 10, paddingHorizontal: 4 }}>
            <Label>What Owlbrake looks at</Label>
            <Bullet color={OWL.violet} text="The token: trust score, mint and freeze rights, honeypot flag, liquidity, pool age, top holders (CoinGecko)" />
            <Bullet color={OWL.violet} text="You: your tilt score, the hour, and how you do on tokens like this one" />
          </View>
        )}

        <CoinGeckoCredit extra={usePhone ? 'phone data stays on this phone' : undefined} />
      </ShellUiPage>
      <QrScanner
        onAddress={(a) => {
          setScanning(false)
          submit(a)
        }}
        onClose={() => setScanning(false)}
        visible={scanning}
      />
      {toast ? <Toast message={toast.message} onHide={hideToast} tone={toast.tone} /> : null}
    </View>
  )
}
