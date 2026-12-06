package org.novaos.files.data

import android.content.Context
import android.net.Uri
import androidx.documentfile.provider.DocumentFile
import org.novaos.files.model.FileItem

/**
 * Storage Access Framework (SAF) repository using DocumentFile.
 * Operates exclusively within URIs explicitly granted by the user.
 */
class SafFilesRepository(private val context: Context) {

    fun hasPersistedReadPermission(treeUri: Uri): Boolean {
        return context.contentResolver.persistedUriPermissions.any { permission ->
            permission.uri == treeUri && permission.isReadPermission
        }
    }

    fun resolveTreeRoot(treeUri: Uri): DocumentFile? {
        return DocumentFile.fromTreeUri(context, treeUri)
    }

    fun listChildren(directory: DocumentFile): List<FileItem> {
        if (!directory.exists() || !directory.isDirectory) return emptyList()
        return directory.listFiles().mapNotNull { doc ->
            val name = doc.name?.trim()
            if (name.isNullOrEmpty()) return@mapNotNull null
            FileItem(
                uriString = doc.uri.toString(),
                name = name,
                isDirectory = doc.isDirectory,
                mimeType = doc.type,
                sizeBytes = if (doc.isDirectory) 0L else doc.length(),
                lastModifiedMillis = doc.lastModified(),
                canWrite = doc.canWrite()
            )
        }
    }

    fun findDocument(directory: DocumentFile, uriString: String): DocumentFile? {
        return directory.listFiles().firstOrNull { it.uri.toString() == uriString }
    }

    fun renameItem(directory: DocumentFile, uriString: String, newName: String): Boolean {
        val target = findDocument(directory, uriString) ?: return false
        if (!target.canWrite()) return false
        return runCatching { target.renameTo(newName) }.getOrDefault(false)
    }

    fun deleteItem(directory: DocumentFile, uriString: String): Boolean {
        val target = findDocument(directory, uriString) ?: return false
        if (!target.canWrite()) return false
        return runCatching { target.delete() }.getOrDefault(false)
    }
}
