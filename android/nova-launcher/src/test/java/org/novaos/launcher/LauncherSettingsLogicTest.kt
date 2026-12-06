package org.novaos.launcher

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.novaos.design.NovaIconShape
import org.novaos.design.NovaThemeMode
import org.novaos.launcher.model.AppEntry
import org.novaos.launcher.model.DockAction
import org.novaos.launcher.model.DockManager

class LauncherSettingsLogicTest {

    private val sampleApps = listOf(
        AppEntry("org.novaos.settings", ".SettingsActivity", "NOVA Settings"),
        AppEntry("org.novaos.calculator", ".CalculatorActivity", "NOVA Calculator"),
        AppEntry("org.novaos.files", ".FilesActivity", "NOVA Files"),
        AppEntry("com.example.clock", ".ClockActivity", "Clock"),
        AppEntry("com.example.browser", ".BrowserActivity", "Browser")
    )

    @Test
    fun `togglePin adds up to four items and rejects fifth when full`() {
        var keys = emptyList<String>()
        for (index in 0 until DockManager.MAX_DOCK_ITEMS) {
            val result = DockManager.togglePin(keys, sampleApps[index].componentKey)
            assertEquals(DockAction.PINNED, result.action)
            keys = result.updatedKeys
        }

        assertEquals(4, keys.size)

        val fifthResult = DockManager.togglePin(keys, sampleApps[4].componentKey)
        assertEquals(DockAction.FULL, fifthResult.action)
        assertEquals(keys, fifthResult.updatedKeys)
    }

    @Test
    fun `togglePin removes already pinned app`() {
        val initial = listOf(sampleApps[0].componentKey, sampleApps[1].componentKey)
        val result = DockManager.togglePin(initial, sampleApps[0].componentKey)

        assertEquals(DockAction.UNPINNED, result.action)
        assertEquals(listOf(sampleApps[1].componentKey), result.updatedKeys)
    }

    @Test
    fun `resolveDockApps preserves pin order and omits uninstalled packages`() {
        val pinned = listOf(
            sampleApps[2].componentKey,
            "com.removed.app/.Main",
            sampleApps[0].componentKey
        )

        val resolved = DockManager.resolveDockApps(sampleApps, pinned)
        assertEquals(listOf("NOVA Files", "NOVA Settings"), resolved.map { it.label })
    }

    @Test
    fun `serialize and deserialize round-trip deduplicates and caps dock entries`() {
        val rawInput = listOf(
            "a/.One",
            "b/.Two",
            "a/.One",
            "c/.Three",
            "d/.Four",
            "e/.Five"
        )
        val serialized = DockManager.serialize(rawInput)
        val restored = DockManager.deserialize(serialized)

        assertEquals(listOf("a/.One", "b/.Two", "c/.Three", "d/.Four"), restored)
        assertTrue(DockManager.deserialize(null).isEmpty())
    }

    @Test
    fun `theme and icon shape preference keys parse safely`() {
        assertEquals(NovaThemeMode.DARK, NovaThemeMode.fromStorageKey("dark"))
        assertEquals(NovaThemeMode.SYSTEM, NovaThemeMode.fromStorageKey("missing"))
        assertEquals(NovaIconShape.CIRCLE, NovaIconShape.fromStorageKey("circle"))
        assertEquals(NovaIconShape.SQUIRCLE, NovaIconShape.fromStorageKey(""))
    }
}
