package org.novaos.launcher.model

enum class DockAction {
    PINNED,
    UNPINNED,
    FULL
}

data class DockUpdateResult(
    val updatedKeys: List<String>,
    val action: DockAction
)

/**
 * Pure immutable favorite-dock state manager for NOVA Launcher.
 */
object DockManager {

    const val MAX_DOCK_ITEMS: Int = 4
    private const val SERIALIZATION_SEPARATOR = "\n"

    fun togglePin(currentKeys: List<String>, componentKey: String): DockUpdateResult {
        val normalized = normalizeKeys(currentKeys)
        val trimmedKey = componentKey.trim()
        if (trimmedKey.isEmpty()) {
            return DockUpdateResult(normalized, DockAction.FULL)
        }

        return if (normalized.contains(trimmedKey)) {
            DockUpdateResult(
                updatedKeys = normalized.filterNot { it == trimmedKey },
                action = DockAction.UNPINNED
            )
        } else if (normalized.size >= MAX_DOCK_ITEMS) {
            DockUpdateResult(
                updatedKeys = normalized,
                action = DockAction.FULL
            )
        } else {
            DockUpdateResult(
                updatedKeys = normalized + trimmedKey,
                action = DockAction.PINNED
            )
        }
    }

    fun resolveDockApps(allApps: List<AppEntry>, pinnedKeys: List<String>): List<AppEntry> {
        if (pinnedKeys.isEmpty() || allApps.isEmpty()) return emptyList()
        val appsByKey = allApps.associateBy { it.componentKey }
        return normalizeKeys(pinnedKeys).mapNotNull { appsByKey[it] }
    }

    fun serialize(keys: List<String>): String {
        return normalizeKeys(keys).joinToString(SERIALIZATION_SEPARATOR)
    }

    fun deserialize(raw: String?): List<String> {
        if (raw.isNullOrBlank()) return emptyList()
        return normalizeKeys(raw.split(SERIALIZATION_SEPARATOR))
    }

    private fun normalizeKeys(keys: List<String>): List<String> {
        return keys
            .map { it.trim() }
            .filter { it.isNotEmpty() }
            .distinct()
            .take(MAX_DOCK_ITEMS)
    }
}
