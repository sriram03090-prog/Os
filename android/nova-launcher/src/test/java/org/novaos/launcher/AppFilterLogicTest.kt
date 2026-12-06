package org.novaos.launcher

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.novaos.launcher.model.AppCatalogFilter
import org.novaos.launcher.model.AppEntry

class AppFilterLogicTest {

    private val sampleApps = listOf(
        AppEntry("org.novaos.notes", ".MainActivity", "Notes"),
        AppEntry("org.novaos.calculator", ".CalcActivity", "Calculator"),
        AppEntry("org.novaos.clock", ".ClockActivity", "Clock"),
        AppEntry("org.novaos.notes", ".MainActivity", "Notes") // duplicate component
    )

    @Test
    fun normalizeAndSort_deduplicatesAndSortsAlphabetically() {
        val sorted = AppCatalogFilter.normalizeAndSort(sampleApps)
        assertEquals(3, sorted.size)
        assertEquals(listOf("Calculator", "Clock", "Notes"), sorted.map { it.label })
    }

    @Test
    fun filterByQuery_matchesLabelAndPackageCaseInsensitively() {
        val normalized = AppCatalogFilter.normalizeAndSort(sampleApps)

        val byLabel = AppCatalogFilter.filterByQuery(normalized, "  calc ")
        assertEquals(1, byLabel.size)
        assertEquals("Calculator", byLabel.first().label)

        val byPackage = AppCatalogFilter.filterByQuery(normalized, "novaos.clock")
        assertEquals(1, byPackage.size)
        assertEquals("Clock", byPackage.first().label)
    }

    @Test
    fun filterByQuery_returnsAllForBlankQueryAndEmptyForNoMatch() {
        val normalized = AppCatalogFilter.normalizeAndSort(sampleApps)

        assertEquals(3, AppCatalogFilter.filterByQuery(normalized, "   ").size)
        assertTrue(AppCatalogFilter.filterByQuery(normalized, "nonexistent-app").isEmpty())
    }
}
