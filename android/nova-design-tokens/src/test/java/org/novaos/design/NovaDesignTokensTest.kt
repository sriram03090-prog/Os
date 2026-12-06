package org.novaos.design

import androidx.appcompat.app.AppCompatDelegate
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class NovaDesignTokensTest {

    @Test
    fun `theme mode parses storage keys case-insensitively and falls back to system`() {
        assertEquals(NovaThemeMode.LIGHT, NovaThemeMode.fromStorageKey("light"))
        assertEquals(NovaThemeMode.DARK, NovaThemeMode.fromStorageKey("  DARK "))
        assertEquals(NovaThemeMode.SYSTEM, NovaThemeMode.fromStorageKey("system"))
        assertEquals(NovaThemeMode.SYSTEM, NovaThemeMode.fromStorageKey("unknown"))
        assertEquals(NovaThemeMode.SYSTEM, NovaThemeMode.fromStorageKey(null))
    }

    @Test
    fun `theme mode maps to expected AppCompat night modes`() {
        assertEquals(AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM, NovaThemeMode.SYSTEM.toNightModeInt())
        assertEquals(AppCompatDelegate.MODE_NIGHT_NO, NovaThemeMode.LIGHT.toNightModeInt())
        assertEquals(AppCompatDelegate.MODE_NIGHT_YES, NovaThemeMode.DARK.toNightModeInt())
    }

    @Test
    fun `icon shape parses storage keys and provides valid corner fractions`() {
        assertEquals(NovaIconShape.SQUIRCLE, NovaIconShape.fromStorageKey("squircle"))
        assertEquals(NovaIconShape.CIRCLE, NovaIconShape.fromStorageKey("CIRCLE"))
        assertEquals(NovaIconShape.ROUNDED, NovaIconShape.fromStorageKey("rounded"))
        assertEquals(NovaIconShape.SQUIRCLE, NovaIconShape.fromStorageKey("invalid"))
        assertEquals(NovaIconShape.SQUIRCLE, NovaIconShape.fromStorageKey(null))

        NovaIconShape.entries.forEach { shape ->
            assertTrue(
                "Corner radius fraction should be between 0 and 0.5",
                shape.cornerRadiusFraction in 0.0f..0.5f
            )
        }
    }

    @Test
    fun `motion durations increase strictly from fast to emphasized`() {
        assertTrue(NovaMotionTokens.FAST_MS < NovaMotionTokens.MEDIUM_MS)
        assertTrue(NovaMotionTokens.MEDIUM_MS < NovaMotionTokens.EMPHASIZED_MS)
    }
}
