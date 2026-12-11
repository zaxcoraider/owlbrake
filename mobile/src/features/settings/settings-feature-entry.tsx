import Ionicons from '@expo/vector-icons/Ionicons'
import { useQueryClient } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Link } from 'expo-router'
import { Switch } from 'heroui-native/switch'
import { useState } from 'react'
import { Linking, Pressable, Text, View } from 'react-native'

import UsageStats from '../../../modules/usage-stats'
import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { owlStore } from '@/features/core/data-access/owlbrake-storage'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { Group, OWL, ScreenTitle, TextAction } from '@/features/ui/owl'
import { isScrollApp, TRACKED_APPS } from '@/features/usage/data-access/apps'
import { openUsageAccess, RestrictedHint, useUsageAccess } from '@/features/usage/ui/usage-access'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { UpdateCard } from '@/features/update/update-card'

function Row({ children }: { children: React.ReactNode }) {
  return <View className="flex-row items-center justify-between gap-3">{children}</View>
}

function LinkRow({
  href,
  icon,
  title,
  detail,
}: {
  href: '/settings/cluster' | '/tools/debug'
  icon: 'server-outline' | 'pulse-outline'
  title: string
  detail: string
}) {
  return (
    <Link asChild href={href}>
      <Pressable accessibilityRole="button">
        <Row>
          <Ionicons color={OWL.calm} name={icon} size={20} />
          <View className="flex-1">
            <Text style={{ color: OWL.text, fontSize: 16 }}>{title}</Text>
            <Text style={{ color: OWL.fog, fontSize: 12 }}>{detail}</Text>
          </View>
          <Ionicons color={OWL.fog} name="chevron-forward" size={18} />
        </Row>
      </Pressable>
    </Link>
  )
}

export function SettingsFeatureEntry() {
  const { account, connect, disconnect } = useMobileWallet()
  const { cluster } = useAppCluster()
  const queryClient = useQueryClient()
  const [muted, setMuted] = useState(() => owlStore.isMuted())
  const [off, setOff] = useState<string[]>(() => owlStore.getOffPkgs())
  const [installed] = useState(() => UsageStats.getInstalledPackages(TRACKED_APPS.map((a) => a.pkg)))
  const scrollApps = TRACKED_APPS.filter((a) => isScrollApp(a) && installed.includes(a.pkg))
  const { granted: usageOn } = useUsageAccess()
  const [confirmDelete, setConfirmDelete] = useState(false)

  function toggleApp(pkg: string, on: boolean) {
    const next = on ? off.filter((p) => p !== pkg) : [...off, pkg]
    setOff(next)
    owlStore.setOffPkgs(next)
  }

  async function deleteEverything() {
    owlStore.deleteEverything()
    queryClient.clear()
    if (account) await disconnect().catch(() => undefined)
  }

  return (
    <ShellUiPage>
      <ScreenTitle title="Settings" />

      <Group title="Wallet">
        <Row>
          <Text style={{ color: OWL.text, fontSize: 16 }}>
            {account ? ellipsify(account.address, 6) : 'Not connected'}
          </Text>
          {account ? (
            <TextAction color={OWL.fog} onPress={() => void disconnect()}>
              Disconnect
            </TextAction>
          ) : (
            <TextAction onPress={() => void connect().then(() => owlStore.setSampleMode(false))}>Connect</TextAction>
          )}
        </Row>
        <LinkRow
          detail={`${cluster.label}${cluster.id === 'solana:mainnet' ? '' : ', a test network where pledges are free'}`}
          href="/settings/cluster"
          icon="server-outline"
          title="Network for pledges"
        />
      </Group>

      <Group footer="Owlbrake checks every 15 minutes and sends at most one warning an hour." title="Tilt warnings">
        <Row>
          <Text style={{ color: OWL.text, flex: 1, fontSize: 16 }}>Send warnings</Text>
          <Switch
            isSelected={!muted}
            onSelectedChange={(on: boolean) => {
              owlStore.setMuted(!on)
              setMuted(!on)
            }}
          />
        </Row>
      </Group>

      <Group title="Apps that count as scrolling">
        {scrollApps.length ? (
          scrollApps.map((a) => (
            <Row key={a.pkg}>
              <Text style={{ color: OWL.text, fontSize: 16 }}>{a.label}</Text>
              <Switch isSelected={!off.includes(a.pkg)} onSelectedChange={(v: boolean) => toggleApp(a.pkg, v)} />
            </Row>
          ))
        ) : (
          <Text style={{ color: OWL.fog, fontSize: 14, lineHeight: 20 }}>
            No Telegram, X or Discord on this phone yet. They&apos;ll count automatically once installed.
          </Text>
        )}
        <Row>
          <Text style={{ color: OWL.text, flex: 1, fontSize: 16 }}>Usage access is {usageOn ? 'on' : 'off'}</Text>
          <TextAction onPress={openUsageAccess}>Change</TextAction>
        </Row>
        <RestrictedHint />
      </Group>

      <Group title="App updates">
        <UpdateCard />
      </Group>

      <Group
        footer="Your phone habits never leave this phone. Owlbrake's server only sees your public wallet address and the tokens you check, to ask CoinGecko about them. The camera is only for scanning token QR codes. Pledges are public on Solana: that's the point."
        title="Privacy"
      >
        <TextAction onPress={() => void Linking.openURL('https://owlbrake.app/privacy')}>Privacy policy</TextAction>
        <View className="gap-2">
          <TextAction
            color={OWL.ember}
            onPress={() => (confirmDelete ? void deleteEverything() : setConfirmDelete(true))}
          >
            {confirmDelete ? 'Tap again to delete everything' : 'Delete everything on this phone'}
          </TextAction>
          {confirmDelete ? (
            <Text style={{ color: OWL.fog, fontSize: 13, lineHeight: 19 }}>
              Removes settings, pledge history and cached data, disconnects your wallet and restarts onboarding. Pledges
              already on Solana stay there.
            </Text>
          ) : null}
        </View>
      </Group>

      <Group footer="Market and trade data by CoinGecko API. Wallet via Solana Mobile Wallet Adapter." title="About">
        <LinkRow
          detail="Raw phone usage and trades, for checking"
          href="/tools/debug"
          icon="pulse-outline"
          title="Data check"
        />
      </Group>
    </ShellUiPage>
  )
}
