package org.novaos.calculator.data

import android.content.Context
import android.content.SharedPreferences
import org.novaos.calculator.engine.HistoryEntry

/**
 * Pure serialization helper and SharedPreferences store for calculation history.
 */
object CalcHistoryCodec {

    const val MAX_ENTRIES = 25
    private const val FIELD_SEPARATOR = "\t"
    private const val ENTRY_SEPARATOR = "\n"

    fun append(existing: List<HistoryEntry>, entry: HistoryEntry): List<HistoryEntry> {
        return (listOf(entry) + existing).take(MAX_ENTRIES)
    }

    fun serialize(entries: List<HistoryEntry>): String {
        return entries.take(MAX_ENTRIES).joinToString(ENTRY_SEPARATOR) { item ->
            val safeExpr = item.expression.replace(FIELD_SEPARATOR, " ").replace(ENTRY_SEPARATOR, " ")
            val safeRes = item.result.replace(FIELD_SEPARATOR, " ").replace(ENTRY_SEPARATOR, " ")
            "$safeExpr$FIELD_SEPARATOR$safeRes"
        }
    }

    fun deserialize(raw: String?): List<HistoryEntry> {
        if (raw.isNullOrBlank()) return emptyList()
        return raw.split(ENTRY_SEPARATOR)
            .mapNotNull { line ->
                val parts = line.split(FIELD_SEPARATOR)
                if (parts.size != 2) return@mapNotNull null
                val expr = parts[0].trim()
                val res = parts[1].trim()
                if (expr.isEmpty() || res.isEmpty()) null else HistoryEntry(expr, res)
            }
            .take(MAX_ENTRIES)
    }
}

class CalcHistoryStore(context: Context) {

    private val prefs: SharedPreferences = context.applicationContext
        .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun loadHistory(): List<HistoryEntry> {
        return CalcHistoryCodec.deserialize(prefs.getString(KEY_HISTORY, null))
    }

    fun record(entry: HistoryEntry): List<HistoryEntry> {
        val updated = CalcHistoryCodec.append(loadHistory(), entry)
        prefs.edit().putString(KEY_HISTORY, CalcHistoryCodec.serialize(updated)).apply()
        return updated
    }

    fun clear() {
        prefs.edit().remove(KEY_HISTORY).apply()
    }

    companion object {
        private const val PREFS_NAME = "nova_calculator_prefs"
        private const val KEY_HISTORY = "calc_history"
    }
}
