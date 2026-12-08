package expo.modules.usagestats

import android.app.AppOpsManager
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Process
import android.provider.Settings
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

// Reads Android's app-usage history (UsageStatsManager). Everything stays on the phone:
// this module only returns data to the app's JavaScript, it never sends anything anywhere.
class UsageStatsModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private val usm: UsageStatsManager
    get() = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager

  override fun definition() = ModuleDefinition {
    Name("UsageStats")

    /** True if the user switched on "Usage access" for this app in Android settings. */
    Function("hasPermission") {
      val ops = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
      val mode = ops.unsafeCheckOpNoThrow(
        AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), context.packageName
      )
      mode == AppOpsManager.MODE_ALLOWED
    }

    /** Opens the "Usage access" settings screen (on our app's entry where the phone supports it). */
    Function("openSettings") {
      val withPackage = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)
        .setData(Uri.parse("package:" + context.packageName))
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      try {
        context.startActivity(withPackage)
      } catch (e: Exception) {
        context.startActivity(
          Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        )
      }
    }

    /** Which of the given package names are installed (needs them listed under <queries>). */
    Function("getInstalledPackages") { candidates: List<String> ->
      val pm = context.packageManager
      candidates.filter { pkg ->
        try {
          pm.getPackageInfo(pkg, 0); true
        } catch (e: PackageManager.NameNotFoundException) {
          false
        }
      }
    }

    /**
     * Foreground/background events for the given apps, plus screen on/off, between two times (ms).
     * Returned raw; the app turns them into sessions in TypeScript (unit-tested there).
     */
    AsyncFunction("getEvents") { fromMs: Double, toMs: Double, packages: List<String> ->
      val wanted = packages.toSet()
      val events = usm.queryEvents(fromMs.toLong(), toMs.toLong())
      val e = UsageEvents.Event()
      val out = ArrayList<Map<String, Any>>()
      while (events.hasNextEvent()) {
        events.getNextEvent(e)
        val kind = when (e.eventType) {
          UsageEvents.Event.ACTIVITY_RESUMED -> "fg"
          UsageEvents.Event.ACTIVITY_PAUSED -> "bg"
          UsageEvents.Event.SCREEN_INTERACTIVE -> "screen_on"
          UsageEvents.Event.SCREEN_NON_INTERACTIVE -> "screen_off"
          else -> null
        } ?: continue
        val isScreen = kind.startsWith("screen")
        if (!isScreen && !wanted.contains(e.packageName)) continue
        out.add(
          mapOf(
            "pkg" to (if (isScreen) "" else e.packageName),
            "type" to kind,
            "time" to e.timeStamp.toDouble()
          )
        )
      }
      out
    }

    /** Daily foreground totals per app (Android keeps these longer than raw events). */
    AsyncFunction("getDailyTotals") { fromMs: Double, toMs: Double, packages: List<String> ->
      val wanted = packages.toSet()
      usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, fromMs.toLong(), toMs.toLong())
        .filter { wanted.contains(it.packageName) && it.totalTimeInForeground > 0 }
        .map {
          mapOf(
            "pkg" to it.packageName,
            "dayStart" to it.firstTimeStamp.toDouble(),
            "dayEnd" to it.lastTimeStamp.toDouble(),
            "foregroundMs" to it.totalTimeInForeground.toDouble(),
            "lastUsed" to it.lastTimeUsed.toDouble()
          )
        }
    }

    /**
     * Go/no-go probe: the oldest raw event the phone still keeps, within the last `lookbackDays`.
     * Tells us how much phone-usage history the app gets on day one. null = no events at all.
     */
    AsyncFunction("getOldestEventTime") { lookbackDays: Double ->
      val now = System.currentTimeMillis()
      val from = now - (lookbackDays * 86_400_000L).toLong()
      val events = usm.queryEvents(from, now)
      val e = UsageEvents.Event()
      if (events.hasNextEvent()) {
        events.getNextEvent(e)
        e.timeStamp.toDouble()
      } else {
        null
      }
    }
  }
}
