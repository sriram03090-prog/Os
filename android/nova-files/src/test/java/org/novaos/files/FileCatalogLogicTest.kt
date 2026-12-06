package org.novaos.files

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test
import org.novaos.files.model.FileCatalogLogic
import org.novaos.files.model.FileCategory
import org.novaos.files.model.FileItem
import org.novaos.files.model.FileSortMode

class FileCatalogLogicTest {

    private val sampleItems = listOf(
        FileItem("content://1", "Notes.md", false, "text/markdown", 1200L, 1_000L, true),
        FileItem("content://2", "Archive", true, null, 0L, 500L, true),
        FileItem("content://3", "Photo.jpg", false, "image/jpeg", 4_500_000L, 3_000L, true),
        FileItem("content://4", "Track.mp3", false, "audio/mpeg", 8_000_000L, 2_000L, false),
        FileItem("content://5", "Design", true, null, 0L, 4_000L, true)
    )

    @Test
    fun `classifyCategory identifies folders, documents, images, and media accurately`() {
        assertEquals(FileCategory.DOCUMENTS, FileCatalogLogic.classifyCategory(sampleItems[0]))
        assertEquals(FileCategory.FOLDERS, FileCatalogLogic.classifyCategory(sampleItems[1]))
        assertEquals(FileCategory.IMAGES, FileCatalogLogic.classifyCategory(sampleItems[2]))
        assertEquals(FileCategory.MEDIA, FileCatalogLogic.classifyCategory(sampleItems[3]))
    }

    @Test
    fun `filterAndSort keeps folders first and respects sort mode`() {
        val byName = FileCatalogLogic.filterAndSort(sampleItems, FileCategory.ALL, FileSortMode.NAME_ASC)
        assertEquals(
            listOf("Archive", "Design", "Notes.md", "Photo.jpg", "Track.mp3"),
            byName.map { it.name }
        )

        val bySize = FileCatalogLogic.filterAndSort(sampleItems, FileCategory.ALL, FileSortMode.SIZE_DESC)
        assertEquals(
            listOf("Archive", "Design", "Track.mp3", "Photo.jpg", "Notes.md"),
            bySize.map { it.name }
        )

        val imagesOnly = FileCatalogLogic.filterAndSort(sampleItems, FileCategory.IMAGES, FileSortMode.NAME_ASC)
        assertEquals(listOf("Photo.jpg"), imagesOnly.map { it.name })
    }

    @Test
    fun `validateRenameInput rejects blank names and path traversal characters`() {
        assertEquals("Report_2026.pdf", FileCatalogLogic.validateRenameInput("  Report_2026.pdf  "))
        assertNull(FileCatalogLogic.validateRenameInput("   "))
        assertNull(FileCatalogLogic.validateRenameInput(".."))
        assertNull(FileCatalogLogic.validateRenameInput("folder/escape.txt"))
        assertNull(FileCatalogLogic.validateRenameInput("bad\\name.txt"))
    }

    @Test
    fun `formatSize renders readable units`() {
        assertEquals("0 B", FileCatalogLogic.formatSize(0L))
        assertEquals("2.0 KB", FileCatalogLogic.formatSize(2048L))
        assertEquals("1.0 MB", FileCatalogLogic.formatSize(1024L * 1024L))
    }
}
