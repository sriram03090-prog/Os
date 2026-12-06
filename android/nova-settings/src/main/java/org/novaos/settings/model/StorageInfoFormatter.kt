package org.novaos.settings.model

import java.util.Locale
import kotlin.math.roundToInt

data class StorageSummary(
    val totalBytes: Long,
    val availableBytes: Long,
    val usedBytes: Long,
    val usedPercent: Int
)

/**
 * Pure storage calculation and human-readable byte formatting helpers.
 */
object StorageInfoFormatter {

    private const val KB = 1024.0
    private const val MB = KB * 1024.0
    private const val GB = MB * 1024.0

    fun summarize(totalBytes: Long, availableBytes: Long): StorageSummary {
        val safeTotal = totalBytes.coerceAtLeast(0L)
        val safeAvailable = availableBytes.coerceIn(0L, safeTotal)
        val used = (safeTotal - safeAvailable).coerceAtLeast(0L)
        val percent = if (safeTotal == 0L) {
            0
        } else {
            ((used.toDouble() / safeTotal.toDouble()) * 100.0)
                .roundToInt()
                .coerceIn(0, 100)
        }
        return StorageSummary(
            totalBytes = safeTotal,
            availableBytes = safeAvailable,
            usedBytes = used,
            usedPercent = percent
        )
    }

    fun formatBytes(bytes: Long): String {
        val safe = bytes.coerceAtLeast(0L).toDouble()
        return when {
            safe >= GB -> String.format(Locale.US, "%.1f GB", safe / GB)
            safe >= MB -> String.format(Locale.US, "%.1f MB", safe / MB)
            safe >= KB -> String.format(Locale.US, "%.1f KB", safe / KB)
            else -> "${bytes.coerceAtLeast(0L)} B"
        }
    }
}
