import { cn } from 'heroui-native/utils'
import type { PropsWithChildren } from 'react'
import { ScrollView, View } from 'react-native'

import { AmbientGlow } from '@/features/ui/motion'

type ShellUiPageProps = PropsWithChildren<{
  centered?: boolean
  contentClassName?: string
  contentContainerClassName?: string
  /** Colour of the slow living background glow; omit for a plain background. */
  glow?: string
}>

export function ShellUiPage({
  centered,
  contentClassName,
  contentContainerClassName,
  children,
  glow,
}: ShellUiPageProps) {
  return (
    <View className="flex-1 bg-background">
      {glow ? <AmbientGlow color={glow} /> : null}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        contentContainerClassName={cn(
          'gap-6 px-4 py-2',
          {
            'flex-grow justify-center ': centered,
          },
          contentContainerClassName,
        )}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View className={cn('gap-6', contentClassName)}>{children}</View>
      </ScrollView>
    </View>
  )
}
