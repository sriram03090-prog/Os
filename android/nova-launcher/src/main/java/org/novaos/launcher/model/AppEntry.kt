package org.novaos.launcher.model

import android.graphics.drawable.Drawable

data class AppEntry(
    val packageName: String,
    val activityName: String,
    val label: String,
    val icon: Drawable? = null
) {
    val componentKey: String
        get() = "$packageName/$activityName"
}

object AppCatalogFilter {

    fun normalizeAndSort(entries: List<AppEntry>): List<AppEntry> {
        return entries
            .distinctBy { it.componentKey }
            .sortedWith(
                compareBy<AppEntry> { it.label.lowercase() }
                    .thenBy { it.packageName.lowercase() }
            )
    }

    fun filterByQuery(entries: List<AppEntry>, rawQuery: String): List<AppEntry> {
        val query = rawQuery.trim().lowercase()
        if (query.isEmpty()) return entries
        return entries.filter { entry ->
            entry.label.lowercase().contains(query) ||
                entry.packageName.lowercase().contains(query)
        }
    }
}
