package org.novaos.settings.ui

import android.content.ActivityNotFoundException
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.StatFs
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import com.google.android.material.dialog.MaterialAlertDialogBuilder
import org.novaos.design.NovaThemeController
import org.novaos.design.NovaThemeMode
import org.novaos.settings.R
import org.novaos.settings.data.SettingsPreferences
import org.novaos.settings.databinding.ActivitySettingsBinding
import org.novaos.settings.model.SettingsShortcut
import org.novaos.settings.model.StorageInfoFormatter
import org.novaos.settings.model.SystemSettingsIntents

class SettingsActivity : AppCompatActivity() {

    private lateinit var binding: ActivitySettingsBinding
    private lateinit var preferences: SettingsPreferences

    override fun onCreate(savedInstanceState: Bundle?) {
        preferences = SettingsPreferences(this)
        NovaThemeController.applyTheme(preferences.getThemeMode())

        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)

        binding = ActivitySettingsBinding.inflate(layoutInflater)
        setContentView(binding.root)

        applyEdgeToEdgeInsets()
        bindAppearanceSection()
        bindSystemShortcuts()
        bindStorageInfo()
        bindAboutInfo()
    }

    override fun onResume() {
        super.onResume()
        bindStorageInfo()
    }

    private fun applyEdgeToEdgeInsets() {
        ViewCompat.setOnApplyWindowInsetsListener(binding.settingsRoot) { view, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom)
            insets
        }
    }

    private fun bindAppearanceSection() {
        updateThemeLabel()
        binding.themeSelectorRow.setOnClickListener {
            showThemePickerDialog()
        }
        binding.displaySettingsButton.setOnClickListener {
            openShortcut(SettingsShortcut.DISPLAY)
        }
        binding.wallpaperSettingsButton.setOnClickListener {
            openShortcut(SettingsShortcut.WALLPAPER)
        }
    }

    private fun bindSystemShortcuts() {
        binding.wifiSettingsButton.setOnClickListener {
            openShortcut(SettingsShortcut.WIFI)
        }
        binding.bluetoothSettingsButton.setOnClickListener {
            openShortcut(SettingsShortcut.BLUETOOTH)
        }
        binding.airplaneSettingsButton.setOnClickListener {
            openShortcut(SettingsShortcut.AIRPLANE_MODE)
        }
        binding.soundSettingsButton.setOnClickListener {
            openShortcut(SettingsShortcut.SOUND)
        }
        binding.storageSettingsButton.setOnClickListener {
            openShortcut(SettingsShortcut.STORAGE)
        }
        binding.deviceInfoButton.setOnClickListener {
            openShortcut(SettingsShortcut.DEVICE_INFO)
        }
    }

    private fun bindStorageInfo() {
        val summary = runCatching {
            val stat = StatFs(Environment.getDataDirectory().path)
            StorageInfoFormatter.summarize(
                totalBytes = stat.totalBytes,
                availableBytes = stat.availableBytes
            )
        }.getOrNull()

        if (summary == null || summary.totalBytes <= 0L) {
            binding.storageProgressBar.progress = 0
            binding.storagePercentText.text = ""
            binding.storageSummaryText.text = getString(R.string.storage_unavailable)
            return
        }

        binding.storageProgressBar.progress = summary.usedPercent
        binding.storagePercentText.text = getString(R.string.storage_percent_format, summary.usedPercent)
        binding.storageSummaryText.text = getString(
            R.string.storage_summary_format,
            StorageInfoFormatter.formatBytes(summary.usedBytes),
            StorageInfoFormatter.formatBytes(summary.totalBytes),
            StorageInfoFormatter.formatBytes(summary.availableBytes)
        )
    }

    private fun bindAboutInfo() {
        binding.androidVersionText.text = getString(
            R.string.about_android_version_format,
            Build.VERSION.RELEASE,
            Build.VERSION.SDK_INT
        )
        binding.deviceModelText.text = getString(
            R.string.about_device_model_format,
            Build.MANUFACTURER,
            Build.MODEL
        )
    }

    private fun showThemePickerDialog() {
        val modes = NovaThemeMode.entries
        val labels = modes.map(::themeDisplayName).toTypedArray()
        val selectedIndex = modes.indexOf(preferences.getThemeMode()).coerceAtLeast(0)

        MaterialAlertDialogBuilder(this)
            .setTitle(R.string.theme_dialog_title)
            .setSingleChoiceItems(labels, selectedIndex) { dialog, index ->
                val chosen = modes[index]
                preferences.setThemeMode(chosen)
                updateThemeLabel()
                NovaThemeController.applyTheme(chosen)
                dialog.dismiss()
            }
            .setNegativeButton(R.string.close_label, null)
            .show()
    }

    private fun updateThemeLabel() {
        binding.themeValueText.text = themeDisplayName(preferences.getThemeMode())
    }

    private fun themeDisplayName(mode: NovaThemeMode): String = when (mode) {
        NovaThemeMode.SYSTEM -> getString(R.string.theme_system)
        NovaThemeMode.LIGHT -> getString(R.string.theme_light)
        NovaThemeMode.DARK -> getString(R.string.theme_dark)
    }

    private fun openShortcut(shortcut: SettingsShortcut) {
        try {
            startActivity(SystemSettingsIntents.buildIntent(shortcut))
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(this, R.string.intent_unavailable_error, Toast.LENGTH_SHORT).show()
        } catch (_: SecurityException) {
            Toast.makeText(this, R.string.intent_unavailable_error, Toast.LENGTH_SHORT).show()
        }
    }
}
