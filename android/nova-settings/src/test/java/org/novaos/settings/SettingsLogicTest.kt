package org.novaos.settings

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.novaos.settings.model.SettingsShortcut
import org.novaos.settings.model.StorageInfoFormatter
import org.novaos.settings.model.SystemSettingsIntents

class SettingsLogicTest {

    @Test
    fun `summarize computes used bytes and percentage accurately`() {
        val total = 100L * 1024L * 1024L * 1024L // 100 GB
        val available = 25L * 1024L * 1024L * 1024L // 25 GB

        val summary = StorageInfoFormatter.summarize(total, available)
        assertEquals(total, summary.totalBytes)
        assertEquals(available, summary.availableBytes)
        assertEquals(total - available, summary.usedBytes)
        assertEquals(75, summary.usedPercent)
    }

    @Test
    fun `summarize handles zero and invalid negative values safely`() {
        val zero = StorageInfoFormatter.summarize(0L, 0L)
        assertEquals(0, zero.usedPercent)
        assertEquals(0L, zero.usedBytes)

        val clamped = StorageInfoFormatter.summarize(1000L, 5000L)
        assertEquals(0L, clamped.usedBytes)
        assertEquals(0, clamped.usedPercent)

        val negative = StorageInfoFormatter.summarize(-500L, -100L)
        assertEquals(0L, negative.totalBytes)
        assertEquals(0, negative.usedPercent)
    }

    @Test
    fun `formatBytes renders readable B, KB, MB, and GB values`() {
        assertEquals("512 B", StorageInfoFormatter.formatBytes(512L))
        assertEquals("1.5 KB", StorageInfoFormatter.formatBytes(1536L))
        assertEquals("2.0 MB", StorageInfoFormatter.formatBytes(2L * 1024L * 1024L))
        assertEquals("64.0 GB", StorageInfoFormatter.formatBytes(64L * 1024L * 1024L * 1024L))
    }

    @Test
    fun `system settings shortcut catalog contains only documented public actions`() {
        SettingsShortcut.entries.forEach { shortcut ->
            assertTrue(SystemSettingsIntents.isPublicStandardAction(shortcut.action))
        }
        assertFalse(SystemSettingsIntents.isPublicStandardAction("android.settings.PRIVATE_PRIVILEGED_ACTION"))
    }
}
