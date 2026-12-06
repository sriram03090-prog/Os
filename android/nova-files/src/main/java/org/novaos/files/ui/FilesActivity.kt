package org.novaos.files.ui

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.widget.EditText
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.documentfile.provider.DocumentFile
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.google.android.material.dialog.MaterialAlertDialogBuilder
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.novaos.files.R
import org.novaos.files.data.SafFilesRepository
import org.novaos.files.databinding.ActivityFilesBinding
import org.novaos.files.model.FileCatalogLogic
import org.novaos.files.model.FileCategory
import org.novaos.files.model.FileItem
import org.novaos.files.model.FileSortMode
import java.text.DateFormat
import java.util.Date

class FilesActivity : AppCompatActivity() {

    private lateinit var binding: ActivityFilesBinding
    private lateinit var repository: SafFilesRepository
    private lateinit var adapter: FileListAdapter

    private val directoryStack = ArrayDeque<DocumentFile>()
    private var currentItems: List<FileItem> = emptyList()
    private var activeCategory: FileCategory = FileCategory.ALL
    private var activeSortMode: FileSortMode = FileSortMode.NAME_ASC

    private val openTreeLauncher = registerForActivityResult(
        ActivityResultContracts.OpenDocumentTree()
    ) { treeUri: Uri? ->
        if (treeUri != null) {
            persistAndOpenTree(treeUri)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)

        binding = ActivityFilesBinding.inflate(layoutInflater)
        setContentView(binding.root)

        applyEdgeToEdgeInsets()

        repository = SafFilesRepository(this)
        adapter = FileListAdapter(::handleItemClick, ::showItemActionsDialog)

        binding.filesRecyclerView.layoutManager = LinearLayoutManager(this)
        binding.filesRecyclerView.adapter = adapter

        bindControls()
        restorePersistedFolder()
    }

    private fun applyEdgeToEdgeInsets() {
        val baseLeft = binding.filesRoot.paddingLeft
        val baseTop = binding.filesRoot.paddingTop
        val baseRight = binding.filesRoot.paddingRight
        val baseBottom = binding.filesRoot.paddingBottom

        ViewCompat.setOnApplyWindowInsetsListener(binding.filesRoot) { view, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(
                baseLeft + systemBars.left,
                baseTop + systemBars.top,
                baseRight + systemBars.right,
                baseBottom + systemBars.bottom
            )
            insets
        }
    }

    private fun bindControls() {
        binding.chooseFolderButton.setOnClickListener { launchFolderPicker() }
        binding.emptyChooseFolderButton.setOnClickListener { launchFolderPicker() }

        binding.upButton.setOnClickListener {
            if (directoryStack.size > 1) {
                directoryStack.removeLast()
                loadCurrentDirectory()
            }
        }

        binding.sortButton.setOnClickListener {
            showSortDialog()
        }

        binding.categoryChipGroup.setOnCheckedStateChangeListener { _, checkedIds ->
            val checkedId = checkedIds.firstOrNull() ?: R.id.chipAll
            activeCategory = when (checkedId) {
                R.id.chipFolders -> FileCategory.FOLDERS
                R.id.chipDocuments -> FileCategory.DOCUMENTS
                R.id.chipImages -> FileCategory.IMAGES
                R.id.chipMedia -> FileCategory.MEDIA
                else -> FileCategory.ALL
            }
            renderCurrentItems()
        }
    }

    private fun launchFolderPicker() {
        try {
            openTreeLauncher.launch(null)
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(this, R.string.folder_load_error, Toast.LENGTH_SHORT).show()
        }
    }

    private fun persistAndOpenTree(treeUri: Uri) {
        val flags = Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION
        runCatching {
            contentResolver.takePersistableUriPermission(treeUri, flags)
        }.onFailure {
            runCatching {
                contentResolver.takePersistableUriPermission(
                    treeUri,
                    Intent.FLAG_GRANT_READ_URI_PERMISSION
                )
            }
        }

        getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_TREE_URI, treeUri.toString())
            .apply()

        openRootUri(treeUri)
    }

    private fun restorePersistedFolder() {
        val saved = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getString(KEY_TREE_URI, null)

        if (saved.isNullOrBlank()) {
            showNoFolderState(getString(R.string.no_folder_granted_message))
            return
        }

        val uri = Uri.parse(saved)
        if (!repository.hasPersistedReadPermission(uri)) {
            showNoFolderState(getString(R.string.permission_revoked_message))
            return
        }

        openRootUri(uri)
    }

    private fun openRootUri(treeUri: Uri) {
        val root = repository.resolveTreeRoot(treeUri)
        if (root == null || !root.exists() || !root.isDirectory) {
            showNoFolderState(getString(R.string.folder_load_error))
            return
        }
        directoryStack.clear()
        directoryStack.addLast(root)
        loadCurrentDirectory()
    }

    private fun loadCurrentDirectory() {
        val currentDir = directoryStack.lastOrNull() ?: run {
            showNoFolderState(getString(R.string.no_folder_granted_message))
            return
        }

        binding.upButton.isEnabled = directoryStack.size > 1
        binding.breadcrumbText.text = directoryStack
            .mapNotNull { it.name }
            .joinToString(" / ")

        lifecycleScope.launch {
            val result = withContext(Dispatchers.IO) {
                runCatching { repository.listChildren(currentDir) }
            }
            result.onSuccess { items ->
                currentItems = items
                renderCurrentItems()
            }.onFailure {
                currentItems = emptyList()
                showNoFolderState(getString(R.string.folder_load_error))
            }
        }
    }

    private fun renderCurrentItems() {
        val displayed = FileCatalogLogic.filterAndSort(currentItems, activeCategory, activeSortMode)
        adapter.submitList(displayed)
        binding.itemCountText.text = getString(R.string.item_count_format, displayed.size)

        if (displayed.isEmpty()) {
            binding.filesRecyclerView.visibility = View.GONE
            binding.emptyStateContainer.visibility = View.VISIBLE
            binding.emptyStateText.text = getString(R.string.empty_folder_message)
            binding.emptyChooseFolderButton.visibility = View.GONE
        } else {
            binding.filesRecyclerView.visibility = View.VISIBLE
            binding.emptyStateContainer.visibility = View.GONE
        }
    }

    private fun showNoFolderState(message: String) {
        currentItems = emptyList()
        adapter.submitList(emptyList())
        binding.breadcrumbText.text = ""
        binding.itemCountText.text = getString(R.string.item_count_format, 0)
        binding.upButton.isEnabled = false
        binding.filesRecyclerView.visibility = View.GONE
        binding.emptyStateContainer.visibility = View.VISIBLE
        binding.emptyStateText.text = message
        binding.emptyChooseFolderButton.visibility = View.VISIBLE
    }

    private fun handleItemClick(item: FileItem) {
        val currentDir = directoryStack.lastOrNull() ?: return
        if (item.isDirectory) {
            val subDir = repository.findDocument(currentDir, item.uriString)
            if (subDir != null && subDir.isDirectory) {
                directoryStack.addLast(subDir)
                loadCurrentDirectory()
            } else {
                Toast.makeText(this, R.string.folder_load_error, Toast.LENGTH_SHORT).show()
            }
            return
        }

        val viewIntent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(Uri.parse(item.uriString), item.mimeType ?: "*/*")
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        try {
            startActivity(viewIntent)
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(this, R.string.open_file_unavailable_toast, Toast.LENGTH_SHORT).show()
        } catch (_: SecurityException) {
            Toast.makeText(this, R.string.open_file_unavailable_toast, Toast.LENGTH_SHORT).show()
        }
    }

    private fun showItemActionsDialog(item: FileItem) {
        val actions = mutableListOf<Pair<String, () -> Unit>>()
        actions.add(getString(R.string.action_details) to { showDetailsDialog(item) })

        if (!item.isDirectory) {
            actions.add(getString(R.string.action_share) to { shareFile(item) })
        }
        if (item.canWrite) {
            actions.add(getString(R.string.action_rename) to { showRenameDialog(item) })
            actions.add(getString(R.string.action_delete) to { showDeleteConfirmDialog(item) })
        }

        val labels = actions.map { it.first }.toTypedArray()
        MaterialAlertDialogBuilder(this)
            .setTitle(item.name)
            .setItems(labels) { _, index ->
                actions[index].second.invoke()
            }
            .setNegativeButton(R.string.cancel_label, null)
            .show()
    }

    private fun showDetailsDialog(item: FileItem) {
        val typeText = if (item.isDirectory) {
            getString(R.string.folder_badge)
        } else {
            item.mimeType ?: getString(R.string.file_badge)
        }
        val sizeText = if (item.isDirectory) "—" else FileCatalogLogic.formatSize(item.sizeBytes)
        val modifiedText = if (item.lastModifiedMillis > 0L) {
            DateFormat.getDateTimeInstance(DateFormat.MEDIUM, DateFormat.SHORT)
                .format(Date(item.lastModifiedMillis))
        } else {
            "—"
        }
        val accessText = if (item.canWrite) {
            getString(R.string.access_read_write)
        } else {
            getString(R.string.access_read_only)
        }

        val body = getString(
            R.string.details_body_format,
            item.name,
            typeText,
            sizeText,
            modifiedText,
            accessText
        )

        MaterialAlertDialogBuilder(this)
            .setTitle(R.string.details_dialog_title)
            .setMessage(body)
            .setPositiveButton(R.string.close_label, null)
            .show()
    }

    private fun showRenameDialog(item: FileItem) {
        val currentDir = directoryStack.lastOrNull() ?: return
        val input = EditText(this).apply {
            setText(item.name)
            hint = getString(R.string.rename_hint)
            setSingleLine(true)
        }

        MaterialAlertDialogBuilder(this)
            .setTitle(R.string.rename_dialog_title)
            .setView(input)
            .setPositiveButton(R.string.save_label) { _, _ ->
                val validName = FileCatalogLogic.validateRenameInput(input.text?.toString())
                if (validName == null) {
                    Toast.makeText(this, R.string.rename_invalid_error, Toast.LENGTH_SHORT).show()
                    return@setPositiveButton
                }
                lifecycleScope.launch {
                    val renamed = withContext(Dispatchers.IO) {
                        repository.renameItem(currentDir, item.uriString, validName)
                    }
                    if (renamed) {
                        Toast.makeText(
                            this@FilesActivity,
                            getString(R.string.rename_success_toast, validName),
                            Toast.LENGTH_SHORT
                        ).show()
                        loadCurrentDirectory()
                    } else {
                        Toast.makeText(
                            this@FilesActivity,
                            R.string.rename_failed_toast,
                            Toast.LENGTH_SHORT
                        ).show()
                    }
                }
            }
            .setNegativeButton(R.string.cancel_label, null)
            .show()
    }

    private fun showDeleteConfirmDialog(item: FileItem) {
        val currentDir = directoryStack.lastOrNull() ?: return
        MaterialAlertDialogBuilder(this)
            .setTitle(R.string.delete_confirm_title)
            .setMessage(getString(R.string.delete_confirm_message, item.name))
            .setPositiveButton(R.string.action_delete) { _, _ ->
                lifecycleScope.launch {
                    val deleted = withContext(Dispatchers.IO) {
                        repository.deleteItem(currentDir, item.uriString)
                    }
                    if (deleted) {
                        Toast.makeText(
                            this@FilesActivity,
                            getString(R.string.delete_success_toast, item.name),
                            Toast.LENGTH_SHORT
                        ).show()
                        loadCurrentDirectory()
                    } else {
                        Toast.makeText(
                            this@FilesActivity,
                            R.string.delete_failed_toast,
                            Toast.LENGTH_SHORT
                        ).show()
                    }
                }
            }
            .setNegativeButton(R.string.cancel_label, null)
            .show()
    }

    private fun shareFile(item: FileItem) {
        val shareIntent = Intent(Intent.ACTION_SEND).apply {
            type = item.mimeType ?: "*/*"
            putExtra(Intent.EXTRA_STREAM, Uri.parse(item.uriString))
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        try {
            startActivity(Intent.createChooser(shareIntent, getString(R.string.share_chooser_title)))
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(this, R.string.share_unavailable_toast, Toast.LENGTH_SHORT).show()
        }
    }

    private fun showSortDialog() {
        val modes = FileSortMode.entries
        val labels = modes.map { mode ->
            when (mode) {
                FileSortMode.NAME_ASC -> getString(R.string.sort_name_asc)
                FileSortMode.MODIFIED_DESC -> getString(R.string.sort_modified_desc)
                FileSortMode.SIZE_DESC -> getString(R.string.sort_size_desc)
            }
        }.toTypedArray()
        val selected = modes.indexOf(activeSortMode).coerceAtLeast(0)

        MaterialAlertDialogBuilder(this)
            .setTitle(R.string.sort_dialog_title)
            .setSingleChoiceItems(labels, selected) { dialog, index ->
                activeSortMode = modes[index]
                renderCurrentItems()
                dialog.dismiss()
            }
            .setNegativeButton(R.string.cancel_label, null)
            .show()
    }

    companion object {
        private const val PREFS_NAME = "nova_files_prefs"
        private const val KEY_TREE_URI = "saf_tree_uri"
    }
}
