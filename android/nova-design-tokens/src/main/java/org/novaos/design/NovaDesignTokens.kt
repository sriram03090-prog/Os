package org.novaos.design

import androidx.appcompat.app.AppCompatDelegate

/**
 * Theme preference modes shared across NOVA Android modules.
 */
enum class NovaThemeMode(val storageKey: String) {
    SYSTEM("system"),
    LIGHT("light"),
    DARK("dark");

    fun toNightModeInt(): Int = when (this) {
        SYSTEM -> AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM
        LIGHT -> AppCompatDelegate.MODE_NIGHT_NO
        DARK -> AppCompatDelegate.MODE_NIGHT_YES
    }

    companion object {
        fun fromStorageKey(key: String?): NovaThemeMode {
            val normalized = key?.trim()?.lowercase()
            return entries.firstOrNull { it.storageKey == normalized } ?: SYSTEM
        }
    }
}

/**
 * Adaptive icon container shape preferences shared by NOVA Launcher and Settings.
 */
enum class NovaIconShape(
    val storageKey: String,
    val cornerRadiusFraction: Float
) {
    SQUIRCLE("squircle", 0.30f),
    CIRCLE("circle", 0.50f),
    ROUNDED("rounded", 0.18f);

    companion object {
        fun fromStorageKey(key: String?): NovaIconShape {
            val normalized = key?.trim()?.lowercase()
            return entries.firstOrNull { it.storageKey == normalized } ?: SQUIRCLE
        }
    }
}

/**
 * Shared motion duration constants (milliseconds) matching values/integers.xml.
 */
object NovaMotionTokens {
    const val FAST_MS: Long = 140L
    const val MEDIUM_MS: Long = 220L
    const val EMPHASIZED_MS: Long = 280L
}

/**
 * Helper to apply NOVA Day/Night preference consistently across activities.
 */
object NovaThemeController {
    fun applyTheme(mode: NovaThemeMode) {
        AppCompatDelegate.setDefaultNightMode(mode.toNightModeInt())
    }
}
