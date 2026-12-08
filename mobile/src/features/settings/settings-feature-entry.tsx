import Constants from 'expo-constants'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useQueryClient } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Link } from 'expo-router'
import { Button } from 'heroui-native/button'
import { Card } from 'heroui-native/card'
import { Switch } from 'heroui-native/switch'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

import UsageStats from '../../../modules/usage-stats'
import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { owlStore } from '@/features/core/data-access/owlbrake-storage'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { Label, OWL } from '@/features/ui/owl'
import { isScrollApp, TRACKED_APPS } from '@/features/usage/data-access/apps'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import packageJson from '../../../package.json'

function Row({ children }: { children: React.ReactNode }) {
  return <View className="flex-row items-center justify-between gap-3 py-2">{children}</View>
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
  const [usageOn] = useState(() => UsageStats.hasPermission())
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
      <Card className="gap-1 p-5">
        <Label>Wallet</Label>
        <Row>
          <Text style={{ color: OWL.text, fontSize: 16 }}>
            {account ? ellipsify(account.address, 6) : 'Not connected'}
          </Text>
          {account ? (
            <Button size="sm" variant="ghost" onPress={() => void disconnect()}>
              Disconnect
            </Button>
          ) : (
            <Button size="sm" onPress={() => void connect().then(() => owlStore.setSampleMode(false))}>
              Connect
            </Button>
          )}
        </Row>
        <LinkRow
          detail={`${cluster.label}${cluster.id === 'solana:mainnet' ? '' : ' (test network: pledges are free)'}`}
          href="/settings/cluster"
          icon="server-outline"
          title="Network for pledges"
        />
      </Card>

      <Card className="gap-1 p-5">
        <Label>Tilt warnings</Label>
        <Row>
          <Text style={{ color: OWL.text, flex: 1, fontSize: 16 }}>Send warnings (max 1 an hour)</Text>
          <Switch
            isSelected={!muted}
            onSelectedChange={(on: boolean) => {
              owlStore.setMuted(!on)
              setMuted(!on)
            }}
          />
        </Row>
      </Card>

      <Card className="gap-1 p-5">
        <Label>Apps that count as scrolling</Label>
        {scrollApps.length ? (
          scrollApps.map((a) => (
            <Row key={a.pkg}>
              <Text style={{ color: OWL.text, fontSize: 16 }}>{a.label}</Text>
              <Switch isSelected={!off.includes(a.pkg)} onSelectedChange={(v: boolean) => toggleApp(a.pkg, v)} />
            </Row>
          ))
        ) : (
          <Text style={{ color: OWL.fog, fontSize: 14, paddingVertical: 8 }}>
            No Telegram, X or Discord on this phone yet. They&apos;ll count automatically once installed.
          </Text>
        )}
        <Text style={{ color: OWL.fog, fontSize: 12 }}>
          Usage access is {usageOn ? 'on' : 'off'}.{' '}
          <Text style={{ color: OWL.calm }} onPress={() => UsageStats.openSettings()}>
            Change in Android settings
          </Text>
        </Text>
      </Card>

      <Card className="gap-3 p-5">
        <Label>Privacy</Label>
        <Text style={{ color: OWL.text, fontSize: 15, lineHeight: 22 }}>
          Your phone habits never leave this phone. Owlbrake&apos;s server only ever sees your public wallet address, to
          fetch your trades from CoinGecko. Pledges are public on Solana: that&apos;s the point.
        </Text>
        <Button
          style={{ backgroundColor: confirmDelete ? OWL.ember : undefined }}
          variant={confirmDelete ? 'primary' : 'outline'}
          onPress={() => (confirmDelete ? void deleteEverything() : setConfirmDelete(true))}
        >
          {confirmDelete ? 'Tap again to delete everything' : 'Delete everything on this phone'}
        </Button>
        {confirmDelete ? (
          <Text style={{ color: OWL.fog, fontSize: 12 }}>
            Removes settings, pledge history and cached data, disconnects your wallet and restarts onboarding. Pledges
            already on Solana stay there.
          </Text>
        ) : null}
      </Card>

      <Card className="gap-1 p-5">
        <Label>About</Label>
        <LinkRow
          detail="Raw phone usage + trades, for checking"
          href="/tools/debug"
          icon="pulse-outline"
          title="Data check"
        />
        <Text style={{ color: OWL.fog, fontSize: 12, paddingTop: 8 }}>
          Market and trade data by CoinGecko API. Wallet via Solana Mobile Wallet Adapter.
        </Text>
        <Text style={{ color: OWL.fog, fontSize: 12 }}>
          {Constants.expoConfig?.name ?? 'Owlbrake'} v{packageJson.version}
        </Text>
      </Card>
    </ShellUiPage>
  )
}
