import * as BackgroundTask from 'expo-background-task'
import * as TaskManager from 'expo-task-manager'

import { owlStore } from '@/features/core/data-access/owlbrake-storage'
import { runTiltCheck } from '@/features/tilt/data-access/tilt-check'

// Runs about every 15 minutes (Android's minimum), even when the app is closed.
export const TILT_TASK = 'owlbrake-tilt-check'

// Must be defined at module load (imported from the root layout), outside any component.
TaskManager.defineTask(TILT_TASK, async () => {
  const wallet = owlStore.getWatchedWallet()
  if (!wallet) return BackgroundTask.BackgroundTaskResult.Success
  try {
    await runTiltCheck(wallet, { notify: true })
    return BackgroundTask.BackgroundTaskResult.Success
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed
  }
})

export async function registerTiltTask() {
  if (await TaskManager.isTaskRegisteredAsync(TILT_TASK)) return
  await BackgroundTask.registerTaskAsync(TILT_TASK, { minimumInterval: 15 })
}
