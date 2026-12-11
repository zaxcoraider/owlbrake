import Ionicons from '@expo/vector-icons/Ionicons'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { Button } from 'heroui-native/button'
import { useRef, useState } from 'react'
import { Linking, Modal, Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { extractAddress } from '@/features/check/util/brake'
import { OWL } from '@/features/ui/owl'

/**
 * Full-screen QR scanner. Reads a token address from any QR: a plain address, a solana: pay link,
 * or a pump.fun / GeckoTerminal / DEX link. The camera is used for nothing else and nothing is saved.
 */
export function QrScanner({ visible, onClose, onAddress }: {
  visible: boolean
  onClose: () => void
  onAddress: (address: string) => void
}) {
  const [permission, requestPermission] = useCameraPermissions()
  const [hint, setHint] = useState<string | null>(null)
  const done = useRef(false)

  function onScanned(data: string) {
    if (done.current) return
    const a = extractAddress(data)
    if (!a) {
      setHint('That QR code has no Solana address in it.')
      return
    }
    done.current = true
    onAddress(a)
  }

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      onShow={() => {
        done.current = false
        setHint(null)
      }}
      visible={visible}
    >
      <View style={{ backgroundColor: '#000', flex: 1 }}>
        {permission?.granted ? (
          <CameraView
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            facing="back"
            onBarcodeScanned={({ data }) => onScanned(data)}
            style={{ flex: 1 }}
          />
        ) : (
          <View style={{ flex: 1, gap: 16, justifyContent: 'center', padding: 32 }}>
            <Text style={{ color: OWL.text, fontSize: 18, lineHeight: 26, textAlign: 'center' }}>
              Owlbrake needs the camera to scan a token QR code. It&apos;s used for nothing else.
            </Text>
            {permission && !permission.canAskAgain ? (
              <Button onPress={() => void Linking.openSettings()}>Open app settings</Button>
            ) : (
              <Button onPress={() => void requestPermission()}>Allow camera</Button>
            )}
          </View>
        )}

        <SafeAreaView
          edges={['top', 'bottom']}
          pointerEvents="box-none"
          style={{ bottom: 0, justifyContent: 'space-between', left: 0, position: 'absolute', right: 0, top: 0 }}
        >
          <View style={{ alignItems: 'flex-end', padding: 16 }}>
            <Pressable
              accessibilityLabel="Close scanner"
              accessibilityRole="button"
              hitSlop={12}
              onPress={onClose}
              style={{ backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 22, padding: 10 }}
            >
              <Ionicons color="#fff" name="close" size={24} />
            </Pressable>
          </View>
          {permission?.granted ? (
            <View pointerEvents="none" style={{ alignItems: 'center', gap: 20 }}>
              <View style={{ borderColor: OWL.calm, borderRadius: 24, borderWidth: 3, height: 240, width: 240 }} />
            </View>
          ) : null}
          <View pointerEvents="none" style={{ padding: 24 }}>
            {permission?.granted ? (
              <Text
                style={{
                  backgroundColor: 'rgba(0,0,0,0.55)',
                  borderRadius: 14,
                  color: hint ? OWL.amber : '#fff',
                  fontSize: 15,
                  lineHeight: 21,
                  overflow: 'hidden',
                  padding: 12,
                  textAlign: 'center',
                }}
              >
                {hint ?? 'Point at a token QR code: an address, a Solana Pay link, or a token page link.'}
              </Text>
            ) : null}
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  )
}
