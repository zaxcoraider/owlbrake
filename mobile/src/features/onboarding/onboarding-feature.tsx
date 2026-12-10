import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Button } from 'heroui-native/button'
import { Switch } from 'heroui-native/switch'
import { useEffect, useState } from 'react'
import { AppState, ScrollView, Text, View } from 'react-native'
import Animated, { LinearTransition, ReduceMotion } from 'react-native-reanimated'
import { SafeAreaView } from 'react-native-safe-area-context'

import UsageStats from '../../../modules/usage-stats'
import { owlStore } from '@/features/core/data-access/owlbrake-storage'
import { AmbientGlow, EASE_OUT, Rise } from '@/features/ui/motion'
import { FONT, Heading, OWL } from '@/features/ui/owl'
import { OwlMark } from '@/features/ui/owl-mark'
import { openUsageAccess, RestrictedHint } from '@/features/usage/ui/usage-access'
import { TRACKED_APPS } from '@/features/usage/data-access/apps'
import { friendlyWalletError } from '@/features/wallet/util/friendly-wallet-error'

function Dots({ step }: { step: number }) {
  return (
    <View className="flex-row gap-2">
      {[0, 1, 2].map((i) => (
        <Animated.View
          key={i}
          layout={LinearTransition.duration(320).easing(EASE_OUT).reduceMotion(ReduceMotion.System)}
          style={{
            backgroundColor: i <= step ? OWL.calm : OWL.line,
            borderRadius: 3,
            height: 6,
            width: i === step ? 28 : 12,
          }}
        />
      ))}
    </View>
  )
}

function Body({ children }: { children: string }) {
  return <Text style={{ color: OWL.fog, fontSize: 16, lineHeight: 24 }}>{children}</Text>
}

function Bullet({ children }: { children: string }) {
  return (
    <View className="flex-row gap-3">
      <Text style={{ color: OWL.calm, fontSize: 16 }}>●</Text>
      <Text style={{ color: OWL.text, flex: 1, fontSize: 15, lineHeight: 22 }}>{children}</Text>
    </View>
  )
}

/** Step 1: connect a wallet (Mobile Wallet Adapter), or look around with the sample wallet. */
function StepWallet({ next }: { next: () => void }) {
  const { account, connect } = useMobileWallet()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  return (
    <View className="gap-6">
      <View className="gap-3">
        <Heading size={34}>When do you lose money?</Heading>
        <Body>
          Owlbrake lines up your Solana trades with your phone habits and shows the patterns behind your losses. Then it
          taps you on the shoulder when you start trading hot.
        </Body>
      </View>
      <View className="gap-3">
        <Bullet>Reads your public trades (via CoinGecko). Never moves your money.</Bullet>
        <Bullet>Phone habits stay on this phone.</Bullet>
        <Bullet>Only shows patterns it can back with real numbers.</Bullet>
      </View>
      {error ? <Text style={{ color: OWL.ember }}>{error}</Text> : null}
      {account ? (
        <Button onPress={next}>Connected · continue</Button>
      ) : (
        <Button
          isDisabled={busy}
          onPress={async () => {
            setBusy(true)
            setError(null)
            try {
              await connect()
              owlStore.setSampleMode(false)
              next()
            } catch (e) {
              setError(friendlyWalletError(e))
            } finally {
              setBusy(false)
            }
          }}
        >
          {busy ? 'Opening your wallet…' : 'Connect wallet'}
        </Button>
      )}
      {!account ? (
        <Button
          variant="ghost"
          onPress={() => {
            owlStore.setSampleMode(true)
            next()
          }}
        >
          Just look around (sample wallet)
        </Button>
      ) : null}
    </View>
  )
}

/** Step 2: Android "Usage access". Optional. */
function StepUsage({ next }: { next: () => void }) {
  const [granted, setGranted] = useState(() => UsageStats.hasPermission())
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') setGranted(UsageStats.hasPermission())
    })
    return () => sub.remove()
  }, [])
  return (
    <View className="gap-6">
      <View className="gap-3">
        <Heading size={34}>Let me see your phone habits</Heading>
        <Body>
          Late-night Telegram, an hour on X before a buy: that&apos;s where tilt starts. Android can tell Owlbrake how
          long you spend in those apps.
        </Body>
      </View>
      <View className="gap-3">
        <Bullet>Only app names and minutes. Never your messages or screen.</Bullet>
        <Bullet>It never leaves this phone. Not even our server sees it.</Bullet>
        <Bullet>You can switch it off any time in Android settings.</Bullet>
      </View>
      {granted ? (
        <>
          <Text style={{ color: OWL.calm, fontSize: 16 }}>✓ Usage access is on</Text>
          <Button onPress={next}>Continue</Button>
        </>
      ) : (
        <>
          <Button onPress={openUsageAccess}>Open Usage access</Button>
          <Text style={{ color: OWL.fog, fontSize: 13 }}>Find Owlbrake in the list, switch it on, then come back.</Text>
          <RestrictedHint />
          <Button variant="ghost" onPress={next}>
            Skip for now (trades only)
          </Button>
        </>
      )}
    </View>
  )
}

/** Step 3: which apps count. Pre-selects the ones installed on this phone. */
function StepApps({ done }: { done: () => void }) {
  const [installed] = useState(() => UsageStats.getInstalledPackages(TRACKED_APPS.map((a) => a.pkg)))
  const shown = TRACKED_APPS.filter((a) => installed.includes(a.pkg))
  const list = shown.length ? shown : TRACKED_APPS
  const [on, setOn] = useState<string[]>(() => list.map((a) => a.pkg))
  return (
    <View className="gap-6">
      <View className="gap-3">
        <Heading size={34}>Which apps do you trade in?</Heading>
        <Body>
          {shown.length
            ? 'Found on this phone. Switch off any you don’t use for crypto.'
            : 'None of the usual apps are installed yet. These will count once they are.'}
        </Body>
      </View>
      <View className="gap-1">
        {list.map((a) => (
          <View className="flex-row items-center justify-between py-2" key={a.pkg}>
            <View>
              <Text style={{ color: OWL.text, fontSize: 16 }}>{a.label}</Text>
              <Text style={{ color: OWL.fog, fontSize: 12 }}>{a.kind}</Text>
            </View>
            <Switch
              isSelected={on.includes(a.pkg)}
              onSelectedChange={(v: boolean) => setOn((cur) => (v ? [...cur, a.pkg] : cur.filter((p) => p !== a.pkg)))}
            />
          </View>
        ))}
      </View>
      <Button
        onPress={() => {
          owlStore.setOffPkgs(list.map((a) => a.pkg).filter((p) => !on.includes(p)))
          done()
        }}
      >
        Show me my patterns
      </Button>
    </View>
  )
}

export function OnboardingFeature() {
  const [step, setStep] = useState(0)
  return (
    <SafeAreaView style={{ backgroundColor: OWL.bg, flex: 1 }}>
      <AmbientGlow color={OWL.calm} />
      <ScrollView contentContainerStyle={{ gap: 28, padding: 24, paddingTop: 32 }}>
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <OwlMark blink={false} size={30} />
            <Text style={{ color: OWL.text, fontFamily: FONT.heading, fontSize: 20 }}>Owlbrake</Text>
          </View>
          <Dots step={step} />
        </View>
        {step === 0 ? (
          <Rise className="items-center py-2">
            <OwlMark size={120} />
          </Rise>
        ) : null}
        <Rise index={1} key={step}>
          {step === 0 ? <StepWallet next={() => setStep(1)} /> : null}
          {step === 1 ? <StepUsage next={() => setStep(2)} /> : null}
          {step === 2 ? <StepApps done={() => owlStore.setOnboarded(true)} /> : null}
        </Rise>
      </ScrollView>
    </SafeAreaView>
  )
}
