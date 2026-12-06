package org.novaos.settings.model

import android.content.Intent
import android.provider.Settings

enum class SettingsShortcut(val action: String) {
    DISPLAY(Settings.ACTION_DISPLAY_SETTINGS),
    WALLPAPER(Intent.ACTION_SET_WALLPAPER),
    WIFI(Settings.ACTION_WIFI_SETTINGS),
    BLUETOOTH(Settings.ACTION_BLUETOOTH_SETTINGS),
    AIRPLANE_MODE(Settings.ACTION_AIRPLANE_MODE_SETTINGS),
    SOUND(Settings.ACTION_SOUND_SETTINGS),
    STORAGE(Settings.ACTION_INTERNAL_STORAGE_SETTINGS),
    DEVICE_INFO(Settings.ACTION_DEVICE_INFO_SETTINGS)
}

/**
 * Pure intent builder for standard public Android Settings screens.
 * No privileged system permissions are used or implied.
 */
object SystemSettingsIntents {

    fun buildIntent(shortcut: SettingsShortcut): Intent {
        return Intent(shortcut.action).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }
    }

    fun isPublicStandardAction(action: String): Boolean {
        return SettingsShortcut.entries.any { it.action == action }
    }
}
