package org.novaos.launcher.data

import android.content.Context
import android.content.SharedPreferences
import org.novaos.design.NovaIconShape
import org.novaos.design.NovaThemeMode
import org.novaos.launcher.model.DockManager

/**
 * Local SharedPreferences store for NOVA Launcher appearance and favorite dock pins.
 */
class LauncherPreferences(context: Context) {

    private val prefs: SharedPreferences = context.applicationContext
        .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun getThemeMode(): NovaThemeMode {
        return NovaThemeMode.fromStorageKey(prefs.getString(KEY_THEME_MODE, null))
    }

    fun setThemeMode(mode: NovaThemeMode) {
        prefs.edit().putString(KEY_THEME_MODE, mode.storageKey).apply()
    }

    fun getIconShape(): NovaIconShape {
        return NovaIconShape.fromStorageKey(prefs.getString(KEY_ICON_SHAPE, null))
    }

    fun setIconShape(shape: NovaIconShape) {
        prefs.edit().putString(KEY_ICON_SHAPE, shape.storageKey).apply()
    }

    fun getPinnedDockKeys(): List<String> {
        return DockManager.deserialize(prefs.getString(KEY_DOCK_PINS, null))
    }

    fun setPinnedDockKeys(keys: List<String>) {
        prefs.edit().putString(KEY_DOCK_PINS, DockManager.serialize(keys)).apply()
    }

    companion object {
        private const val PREFS_NAME = "nova_launcher_prefs"
        private const val KEY_THEME_MODE = "theme_mode"
        private const val KEY_ICON_SHAPE = "icon_shape"
        private const val KEY_DOCK_PINS = "dock_pins"
    }
}
