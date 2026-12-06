package org.novaos.settings.data

import android.content.Context
import android.content.SharedPreferences
import org.novaos.design.NovaThemeMode

class SettingsPreferences(context: Context) {

    private val prefs: SharedPreferences = context.applicationContext
        .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun getThemeMode(): NovaThemeMode {
        return NovaThemeMode.fromStorageKey(prefs.getString(KEY_THEME_MODE, null))
    }

    fun setThemeMode(mode: NovaThemeMode) {
        prefs.edit().putString(KEY_THEME_MODE, mode.storageKey).apply()
    }

    companion object {
        private const val PREFS_NAME = "nova_settings_prefs"
        private const val KEY_THEME_MODE = "theme_mode"
    }
}
