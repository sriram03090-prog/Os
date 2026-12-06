package org.novaos.launcher.data

import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import org.novaos.launcher.model.AppCatalogFilter
import org.novaos.launcher.model.AppEntry

class InstalledAppsRepository(
    private val packageManager: PackageManager,
    private val selfPackageName: String
) {

    fun loadLaunchableApps(): List<AppEntry> {
        val launcherIntent = Intent(Intent.ACTION_MAIN, null).apply {
            addCategory(Intent.CATEGORY_LAUNCHER)
        }

        val resolved = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            packageManager.queryIntentActivities(
                launcherIntent,
                PackageManager.ResolveInfoFlags.of(0L)
            )
        } else {
            @Suppress("DEPRECATION")
            packageManager.queryIntentActivities(launcherIntent, 0)
        }

        val mapped = resolved.mapNotNull { resolveInfo ->
            val activityInfo = resolveInfo.activityInfo ?: return@mapNotNull null
            if (activityInfo.packageName == selfPackageName) return@mapNotNull null
            val label = resolveInfo.loadLabel(packageManager)?.toString()?.trim()
            if (label.isNullOrEmpty()) return@mapNotNull null

            AppEntry(
                packageName = activityInfo.packageName,
                activityName = activityInfo.name,
                label = label,
                icon = resolveInfo.loadIcon(packageManager)
            )
        }

        return AppCatalogFilter.normalizeAndSort(mapped)
    }
}
