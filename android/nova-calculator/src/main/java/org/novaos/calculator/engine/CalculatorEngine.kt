package org.novaos.calculator.engine

import java.math.BigDecimal
import java.math.MathContext

enum class CalcOperator(val symbol: String) {
    ADD("+"),
    SUBTRACT("−"),
    MULTIPLY("×"),
    DIVIDE("÷")
}

enum class CalcError {
    DIVIDE_BY_ZERO,
    INVALID_OPERATION
}

data class HistoryEntry(
    val expression: String,
    val result: String
)

data class CalculatorState(
    val display: String = "0",
    val expression: String = "",
    val accumulator: BigDecimal? = null,
    val pendingOperator: CalcOperator? = null,
    val waitingForOperand: Boolean = false,
    val error: CalcError? = null,
    val lastCompletedEntry: HistoryEntry? = null
)

/**
 * Pure immutable BigDecimal arithmetic engine for NOVA Calculator.
 */
object CalculatorEngine {

    private val MATH_CONTEXT: MathContext = MathContext.DECIMAL64
    private val HUNDRED: BigDecimal = BigDecimal(100)

    fun inputDigit(state: CalculatorState, digit: Char): CalculatorState {
        require(digit in '0'..'9') { "Digit must be 0..9" }
        val base = if (state.error != null) CalculatorState() else state.copy(lastCompletedEntry = null)

        val nextDisplay = when {
            base.waitingForOperand -> digit.toString()
            base.display == "0" -> digit.toString()
            base.display == "-0" -> "-$digit"
            else -> base.display + digit
        }
        return base.copy(display = nextDisplay, waitingForOperand = false)
    }

    fun inputDecimal(state: CalculatorState): CalculatorState {
        val base = if (state.error != null) CalculatorState() else state.copy(lastCompletedEntry = null)
        if (base.waitingForOperand) {
            return base.copy(display = "0.", waitingForOperand = false)
        }
        if (base.display.contains('.')) return base
        return base.copy(display = base.display + ".")
    }

    fun clear(): CalculatorState = CalculatorState()

    fun deleteLast(state: CalculatorState): CalculatorState {
        if (state.error != null) return CalculatorState()
        if (state.waitingForOperand) return state.copy(lastCompletedEntry = null)

        val trimmed = state.display.dropLast(1)
        val normalized = if (trimmed.isEmpty() || trimmed == "-") "0" else trimmed
        return state.copy(display = normalized, lastCompletedEntry = null)
    }

    fun toggleSign(state: CalculatorState): CalculatorState {
        if (state.error != null) return CalculatorState()
        val parsed = parseDecimal(state.display) ?: return state.copy(error = CalcError.INVALID_OPERATION)
        if (parsed.compareTo(BigDecimal.ZERO) == 0) {
            return state.copy(display = "0", lastCompletedEntry = null)
        }
        return state.copy(
            display = formatDecimal(parsed.negate()),
            waitingForOperand = false,
            lastCompletedEntry = null
        )
    }

    fun applyPercent(state: CalculatorState): CalculatorState {
        if (state.error != null) return CalculatorState()
        val current = parseDecimal(state.display) ?: return state.copy(error = CalcError.INVALID_OPERATION)
        val percentValue = current.divide(HUNDRED, MATH_CONTEXT)
        return state.copy(
            display = formatDecimal(percentValue),
            waitingForOperand = false,
            lastCompletedEntry = null
        )
    }

    fun inputOperator(state: CalculatorState, operator: CalcOperator): CalculatorState {
        if (state.error != null) return CalculatorState()
        val current = parseDecimal(state.display) ?: return state.copy(error = CalcError.INVALID_OPERATION)

        if (state.accumulator == null) {
            return state.copy(
                accumulator = current,
                pendingOperator = operator,
                expression = "${formatDecimal(current)} ${operator.symbol}",
                waitingForOperand = true,
                lastCompletedEntry = null
            )
        }

        if (state.waitingForOperand && state.pendingOperator != null) {
            return state.copy(
                pendingOperator = operator,
                expression = "${formatDecimal(state.accumulator)} ${operator.symbol}",
                lastCompletedEntry = null
            )
        }

        val pending = state.pendingOperator ?: return state.copy(
            accumulator = current,
            pendingOperator = operator,
            expression = "${formatDecimal(current)} ${operator.symbol}",
            waitingForOperand = true
        )

        val computed = compute(state.accumulator, current, pending)
            ?: return CalculatorState(error = CalcError.DIVIDE_BY_ZERO, display = "0")

        val formatted = formatDecimal(computed)
        return CalculatorState(
            display = formatted,
            expression = "$formatted ${operator.symbol}",
            accumulator = computed,
            pendingOperator = operator,
            waitingForOperand = true
        )
    }

    fun evaluate(state: CalculatorState): CalculatorState {
        if (state.error != null) return CalculatorState()
        val acc = state.accumulator ?: return state.copy(lastCompletedEntry = null)
        val op = state.pendingOperator ?: return state.copy(lastCompletedEntry = null)
        val rhs = parseDecimal(state.display) ?: return state.copy(error = CalcError.INVALID_OPERATION)

        val computed = compute(acc, rhs, op)
            ?: return CalculatorState(
                display = "0",
                expression = "${formatDecimal(acc)} ${op.symbol} ${formatDecimal(rhs)}",
                error = CalcError.DIVIDE_BY_ZERO
            )

        val expr = "${formatDecimal(acc)} ${op.symbol} ${formatDecimal(rhs)}"
        val formatted = formatDecimal(computed)
        return CalculatorState(
            display = formatted,
            expression = "$expr =",
            accumulator = null,
            pendingOperator = null,
            waitingForOperand = true,
            lastCompletedEntry = HistoryEntry(expression = expr, result = formatted)
        )
    }

    fun loadValue(value: String): CalculatorState {
        val parsed = parseDecimal(value) ?: return CalculatorState()
        return CalculatorState(
            display = formatDecimal(parsed),
            waitingForOperand = false
        )
    }

    fun formatDecimal(value: BigDecimal): String {
        if (value.compareTo(BigDecimal.ZERO) == 0) return "0"
        val stripped = value.stripTrailingZeros()
        val plain = stripped.toPlainString()
        return if (plain.length > 18) stripped.round(MATH_CONTEXT).toString() else plain
    }

    private fun parseDecimal(raw: String): BigDecimal? {
        return runCatching { BigDecimal(raw) }.getOrNull()
    }

    private fun compute(lhs: BigDecimal, rhs: BigDecimal, op: CalcOperator): BigDecimal? {
        return when (op) {
            CalcOperator.ADD -> lhs.add(rhs, MATH_CONTEXT)
            CalcOperator.SUBTRACT -> lhs.subtract(rhs, MATH_CONTEXT)
            CalcOperator.MULTIPLY -> lhs.multiply(rhs, MATH_CONTEXT)
            CalcOperator.DIVIDE -> {
                if (rhs.compareTo(BigDecimal.ZERO) == 0) {
                    null
                } else {
                    lhs.divide(rhs, MATH_CONTEXT)
                }
            }
        }
    }
}
