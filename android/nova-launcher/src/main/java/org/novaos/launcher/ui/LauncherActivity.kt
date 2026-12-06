package org.novaos.launcher.ui

import android.content.ActivityNotFoundException
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.res.Configuration
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.widget.doAfterTextChanged
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.GridLayoutManager
import com.google.android.material.dialog.MaterialAlertDialogBuilder
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.novaos.design.NovaIconShape
import org.novaos.design.NovaThemeController
import org.novaos.design.NovaThemeMode
import org.novaos.launcher.R
import org.novaos.launcher.data.InstalledAppsRepository
import org.novaos.launcher.data.LauncherPreferences
import org.novaos.launcher.databinding.ActivityLauncherBinding
import org.novaos.launcher.model.AppCatalogFilter
import org.novaos.launcher.model.AppEntry
import org.novaos.launcher.model.DockAction
import org.novaos.launcher.model.DockManager

class LauncherActivity : AppCompatActivity() {

    private lateinit var binding: ActivityLauncherBinding
    private lateinit var repository: InstalledAppsRepository
    private lateinit var preferences: LauncherPreferences
    private lateinit var appGridAdapter: AppGridAdapter
    private lateinit var dockAdapter: AppGridAdapter

    private var allApps: List<AppEntry> = emptyList()
    private var currentQuery: String = ""
    private var pinnedDockKeys: List<String> = emptyList()
    private var loadFailed: Boolean = false
    private var receiverRegistered: Boolean = false

    private val packageChangeReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            refreshApps()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        preferences = LauncherPreferences(this)
        NovaThemeController.applyTheme(preferences.getThemeMode())

        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)

        binding = ActivityLauncherBinding.inflate(layoutInflater)
        setContentView(binding.root)

        applyEdgeToEdgeInsets()

        repository = InstalledAppsRepository(packageManager, packageName)
        pinnedDockKeys = preferences.getPinnedDockKeys()

        appGridAdapter = AppGridAdapter(::launchApp, ::toggleDockPin)
        dockAdapter = AppGridAdapter(::launchApp, ::toggleDockPin)

        val spanCount = calculateGridSpanCount()
        binding.appsRecyclerView.layoutManager = GridLayoutManager(this, spanCount)
        binding.appsRecyclerView.adapter = appGridAdapter

        binding.dockRecyclerView.layoutManager = GridLayoutManager(this, DockManager.MAX_DOCK_ITEMS)
        binding.dockRecyclerView.adapter = dockAdapter

        applyAdapterPresentation()

        binding.searchEditText.doAfterTextChanged { editable ->
            currentQuery = editable?.toString().orEmpty()
            renderAppsAndDock()
        }

        binding.customizeButton.setOnClickListener {
            showCustomizeDialog()
        }

        binding.settingsButton.setOnClickListener {
            openNovaOrSystemSettings()
        }

        binding.retryButton.setOnClickListener {
            refreshApps()
        }

        registerPackageObserver()
        refreshApps()
    }

    override fun onDestroy() {
        super.onDestroy()
        if (receiverRegistered) {
            try {
                unregisterReceiver(packageChangeReceiver)
            } catch (_: IllegalArgumentException) {
                // Receiver already unregistered by framework.
            }
            receiverRegistered = false
        }
    }

    private fun calculateGridSpanCount(): Int {
        val isLargeWidth = resources.configuration.smallestScreenWidthDp >= 600 ||
            resources.configuration.orientation == Configuration.ORIENTATION_LANDSCAPE
        return if (isLargeWidth) 6 else 4
    }

    private fun applyEdgeToEdgeInsets() {
        ViewCompat.setOnApplyWindowInsetsListener(binding.launcherRoot) { view, insets ->
            val systemBars = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.ime()
            )
            view.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom)
            insets
        }
    }

    private fun registerPackageObserver() {
        val filter = IntentFilter().apply {
            addAction(Intent.ACTION_PACKAGE_ADDED)
            addAction(Intent.ACTION_PACKAGE_REMOVED)
            addAction(Intent.ACTION_PACKAGE_CHANGED)
            addDataScheme("package")
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(packageChangeReceiver, filter, RECEIVER_NOT_EXPORTED)
        } else {
            registerReceiver(packageChangeReceiver, filter)
        }
        receiverRegistered = true
    }

    private fun refreshApps() {
        lifecycleScope.launch {
            val result = withContext(Dispatchers.IO) {
                runCatching { repository.loadLaunchableApps() }
            }
            result.onSuccess { loaded ->
                loadFailed = false
                allApps = loaded
                renderAppsAndDock()
            }.onFailure {
                loadFailed = true
                allApps = emptyList()
                renderAppsAndDock()
            }
        }
    }

    private fun applyAdapterPresentation() {
        val shape = preferences.getIconShape()
        val pinnedSet = pinnedDockKeys.toSet()
        appGridAdapter.updatePresentation(shape, pinnedSet)
        dockAdapter.updatePresentation(shape, pinnedSet)
    }

    private fun renderAppsAndDock() {
        val filtered = AppCatalogFilter.filterByQuery(allApps, currentQuery)
        appGridAdapter.submitList(filtered)
        binding.appsCountLabel.text = getString(R.string.apps_count_format, filtered.size)

        if (loadFailed) {
            binding.emptyStateContainer.visibility = View.VISIBLE
            binding.emptyStateText.text = getString(R.string.apps_load_error)
            binding.retryButton.visibility = View.VISIBLE
        } else if (filtered.isEmpty()) {
            binding.emptyStateContainer.visibility = View.VISIBLE
            binding.emptyStateText.text = if (allApps.isEmpty()) {
                getString(R.string.empty_installed_apps_message)
            } else {
                getString(R.string.empty_apps_message)
            }
            binding.retryButton.visibility = View.GONE
        } else {
            binding.emptyStateContainer.visibility = View.GONE
        }

        val dockApps = DockManager.resolveDockApps(allApps, pinnedDockKeys)
        dockAdapter.submitList(dockApps)
        if (dockApps.isEmpty()) {
            binding.dockRecyclerView.visibility = View.GONE
            binding.dockEmptyHint.visibility = View.VISIBLE
        } else {
            binding.dockRecyclerView.visibility = View.VISIBLE
            binding.dockEmptyHint.visibility = View.GONE
        }
    }

    private fun toggleDockPin(entry: AppEntry) {
        val update = DockManager.togglePin(pinnedDockKeys, entry.componentKey)
        pinnedDockKeys = update.updatedKeys
        preferences.setPinnedDockKeys(pinnedDockKeys)
        applyAdapterPresentation()
        renderAppsAndDock()

        val message = when (update.action) {
            DockAction.PINNED -> getString(R.string.dock_pinned_toast, entry.label)
            DockAction.UNPINNED -> getString(R.string.dock_unpinned_toast, entry.label)
            DockAction.FULL -> getString(R.string.dock_full_toast)
        }
        Toast.makeText(this, message, Toast.LENGTH_SHORT).show()
    }

    private fun showCustomizeDialog() {
        val currentThemeLabel = themeDisplayName(preferences.getThemeMode())
        val currentShapeLabel = iconShapeDisplayName(preferences.getIconShape())
        val options = arrayOf(
            getString(R.string.choose_theme_option, currentThemeLabel),
            getString(R.string.choose_icon_shape_option, currentShapeLabel)
        )

        MaterialAlertDialogBuilder(this)
            .setTitle(R.string.customize_dialog_title)
            .setItems(options) { _, which ->
                when (which) {
                    0 -> showThemePickerDialog()
                    1 -> showIconShapePickerDialog()
                }
            }
            .setNegativeButton(R.string.close_label, null)
            .show()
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
                NovaThemeController.applyTheme(chosen)
                dialog.dismiss()
            }
            .setNegativeButton(R.string.close_label, null)
            .show()
    }

    private fun showIconShapePickerDialog() {
        val shapes = NovaIconShape.entries
        val labels = shapes.map(::iconShapeDisplayName).toTypedArray()
        val selectedIndex = shapes.indexOf(preferences.getIconShape()).coerceAtLeast(0)

        MaterialAlertDialogBuilder(this)
            .setTitle(R.string.icon_shape_dialog_title)
            .setSingleChoiceItems(labels, selectedIndex) { dialog, index ->
                val chosen = shapes[index]
                preferences.setIconShape(chosen)
                applyAdapterPresentation()
                dialog.dismiss()
            }
            .setNegativeButton(R.string.close_label, null)
            .show()
    }

    private fun themeDisplayName(mode: NovaThemeMode): String = when (mode) {
        NovaThemeMode.SYSTEM -> getString(R.string.theme_system)
        NovaThemeMode.LIGHT -> getString(R.string.theme_light)
        NovaThemeMode.DARK -> getString(R.string.theme_dark)
    }

    private fun iconShapeDisplayName(shape: NovaIconShape): String = when (shape) {
        NovaIconShape.SQUIRCLE -> getString(R.string.shape_squircle)
        NovaIconShape.CIRCLE -> getString(R.string.shape_circle)
        NovaIconShape.ROUNDED -> getString(R.string.shape_rounded)
    }

    private fun launchApp(entry: AppEntry) {
        val intent = Intent(Intent.ACTION_MAIN).apply {
            addCategory(Intent.CATEGORY_LAUNCHER)
            component = ComponentName(entry.packageName, entry.activityName)
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED
        }
        try {
            startActivity(intent)
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(this, R.string.launch_app_error, Toast.LENGTH_SHORT).show()
        } catch (_: SecurityException) {
            Toast.makeText(this, R.string.launch_app_error, Toast.LENGTH_SHORT).show()
        }
    }

    private fun openNovaOrSystemSettings() {
        val novaSettingsIntent = packageManager.getLaunchIntentForPackage(NOVA_SETTINGS_PACKAGE)
        val intent = novaSettingsIntent ?: Intent(Settings.ACTION_SETTINGS).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }
        try {
            startActivity(intent)
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(this, R.string.launch_app_error, Toast.LENGTH_SHORT).show()
        }
    }

    companion object {
        private const val NOVA_SETTINGS_PACKAGE = "org.novaos.settings"
    }
}
