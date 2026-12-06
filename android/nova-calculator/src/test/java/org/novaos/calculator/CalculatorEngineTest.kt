package org.novaos.calculator

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.novaos.calculator.data.CalcHistoryCodec
import org.novaos.calculator.engine.CalcError
import org.novaos.calculator.engine.CalcOperator
import org.novaos.calculator.engine.CalculatorEngine
import org.novaos.calculator.engine.CalculatorState
import org.novaos.calculator.engine.HistoryEntry

class CalculatorEngineTest {

    private fun enterNumber(initial: CalculatorState, value: String): CalculatorState {
        var state = initial
        for (ch in value) {
            state = when (ch) {
                '.' -> CalculatorEngine.inputDecimal(state)
                '-' -> CalculatorEngine.toggleSign(state)
                else -> CalculatorEngine.inputDigit(state, ch)
            }
        }
        return state
    }

    @Test
    fun `basic arithmetic operations evaluate accurately`() {
        var s = enterNumber(CalculatorState(), "12")
        s = CalculatorEngine.inputOperator(s, CalcOperator.ADD)
        s = enterNumber(s, "8")
        s = CalculatorEngine.evaluate(s)
        assertEquals("20", s.display)
        assertNotNull(s.lastCompletedEntry)

        s = CalculatorEngine.inputOperator(s, CalcOperator.MULTIPLY)
        s = enterNumber(s, "3")
        s = CalculatorEngine.evaluate(s)
        assertEquals("60", s.display)

        s = CalculatorEngine.inputOperator(s, CalcOperator.SUBTRACT)
        s = enterNumber(s, "15")
        s = CalculatorEngine.evaluate(s)
        assertEquals("45", s.display)

        s = CalculatorEngine.inputOperator(s, CalcOperator.DIVIDE)
        s = enterNumber(s, "9")
        s = CalculatorEngine.evaluate(s)
        assertEquals("5", s.display)
    }

    @Test
    fun `decimal arithmetic avoids binary floating-point drift`() {
        var s = enterNumber(CalculatorState(), "0.1")
        s = CalculatorEngine.inputOperator(s, CalcOperator.ADD)
        s = enterNumber(s, "0.2")
        s = CalculatorEngine.evaluate(s)

        assertEquals("0.3", s.display)
        assertNull(s.error)
    }

    @Test
    fun `division by zero returns error and recovers cleanly on next digit`() {
        var s = enterNumber(CalculatorState(), "42")
        s = CalculatorEngine.inputOperator(s, CalcOperator.DIVIDE)
        s = enterNumber(s, "0")
        s = CalculatorEngine.evaluate(s)

        assertEquals(CalcError.DIVIDE_BY_ZERO, s.error)

        s = CalculatorEngine.inputDigit(s, '7')
        assertNull(s.error)
        assertEquals("7", s.display)
    }

    @Test
    fun `percent, sign toggle, backspace, and clear work predictably`() {
        var s = enterNumber(CalculatorState(), "50")
        s = CalculatorEngine.applyPercent(s)
        assertEquals("0.5", s.display)

        s = CalculatorEngine.toggleSign(s)
        assertEquals("-0.5", s.display)

        s = CalculatorEngine.deleteLast(s)
        assertEquals("-0.", s.display)

        s = CalculatorEngine.clear()
        assertEquals("0", s.display)
        assertEquals("", s.expression)
    }

    @Test
    fun `history codec round-trips and enforces maximum entry count`() {
        var history = emptyList<HistoryEntry>()
        for (i in 1..30) {
            history = CalcHistoryCodec.append(history, HistoryEntry("$i + 1", "${i + 1}"))
        }
        assertEquals(CalcHistoryCodec.MAX_ENTRIES, history.size)
        assertEquals("30 + 1", history.first().expression)

        val encoded = CalcHistoryCodec.serialize(history)
        val decoded = CalcHistoryCodec.deserialize(encoded)
        assertEquals(history, decoded)
        assertTrue(CalcHistoryCodec.deserialize(null).isEmpty())
    }
}
