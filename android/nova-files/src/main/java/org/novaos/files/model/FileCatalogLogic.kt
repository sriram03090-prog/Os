package org.novaos.files.model

import java.util.Locale

enum class FileCategory {
    ALL,
    FOLDERS,
    DOCUMENTS,
    IMAGES,
    MEDIA
}

enum class FileSortMode {
    NAME_ASC,
    MODIFIED_DESC,
    SIZE_DESC
}

data class FileItem(
    val uriString: String,
    val name: String,
    val isDirectory: Boolean,
    val mimeType: String?,
    val sizeBytes: Long,
    val lastModifiedMillis: Long,
    val canWrite: Boolean
)

/**
 * Pure filtering, sorting, classification, formatting, and validation logic for NOVA Files.
 */
object FileCatalogLogic {

    private const val KB = 1024.0
    private const val MB = KB * 1024.0
    private const val GB = MB * 1024.0

    fun classifyCategory(item: FileItem): FileCategory {
        if (item.isDirectory) return FileCategory.FOLDERS
        val mime = item.mimeType?.lowercase(Locale.US).orEmpty()
        val lowerName = item.name.lowercase(Locale.US)

        return when {
            mime.startsWith("image/") ||
                lowerName.endsWith(".png") ||
                lowerName.endsWith(".jpg") ||
                lowerName.endsWith(".jpeg") ||
                lowerName.endsWith(".webp") -> FileCategory.IMAGES

            mime.startsWith("audio/") ||
                mime.startsWith("video/") ||
                lowerName.endsWith(".mp3") ||
                lowerName.endsWith(".mp4") ||
                lowerName.endsWith(".mkv") ||
                lowerName.endsWith(".wav") -> FileCategory.MEDIA

            mime.startsWith("text/") ||
                mime == "application/pdf" ||
                mime.contains("document") ||
                mime.contains("spreadsheet") ||
                mime.contains("presentation") ||
                lowerName.endsWith(".pdf") ||
                lowerName.endsWith(".txt") ||
                lowerName.endsWith(".md") ||
                lowerName.endsWith(".doc") ||
                lowerName.endsWith(".docx") -> FileCategory.DOCUMENTS

            else -> FileCategory.ALL
        }
    }

    fun filterAndSort(
        items: List<FileItem>,
        category: FileCategory,
        sortMode: FileSortMode
    ): List<FileItem> {
        val filtered = when (category) {
            FileCategory.ALL -> items
            FileCategory.FOLDERS -> items.filter { it.isDirectory }
            else -> items.filter { !it.isDirectory && classifyCategory(it) == category }
        }

        val comparator = when (sortMode) {
            FileSortMode.NAME_ASC -> compareByDescending<FileItem> { it.isDirectory }
                .thenBy { it.name.lowercase(Locale.US) }

            FileSortMode.MODIFIED_DESC -> compareByDescending<FileItem> { it.isDirectory }
                .thenByDescending { it.lastModifiedMillis }
                .thenBy { it.name.lowercase(Locale.US) }

            FileSortMode.SIZE_DESC -> compareByDescending<FileItem> { it.isDirectory }
                .thenByDescending { it.sizeBytes }
                .thenBy { it.name.lowercase(Locale.US) }
        }

        return filtered.sortedWith(comparator)
    }

    fun formatSize(bytes: Long): String {
        val safe = bytes.coerceAtLeast(0L).toDouble()
        return when {
            safe >= GB -> String.format(Locale.US, "%.1f GB", safe / GB)
            safe >= MB -> String.format(Locale.US, "%.1f MB", safe / MB)
            safe >= KB -> String.format(Locale.US, "%.1f KB", safe / KB)
            else -> "${bytes.coerceAtLeast(0L)} B"
        }
    }

    fun validateRenameInput(rawName: String?): String? {
        val trimmed = rawName?.trim().orEmpty()
        if (trimmed.isEmpty()) return null
        if (trimmed == "." || trimmed == "..") return null
        if (trimmed.contains('/') || trimmed.contains('\\') || trimmed.contains('\u0000')) {
            return null
        }
        return trimmed
    }
}
