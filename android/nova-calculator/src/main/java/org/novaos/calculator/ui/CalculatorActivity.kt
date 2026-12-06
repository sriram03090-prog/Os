package org.novaos.calculator.ui

import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import com.google.android.material.dialog.MaterialAlertDialogBuilder
import org.novaos.calculator.R
import org.novaos.calculator.data.CalcHistoryStore
import org.novaos.calculator.databinding.ActivityCalculatorBinding
import org.novaos.calculator.engine.CalcError
import org.novaos.calculator.engine.CalcOperator
import org.novaos.calculator.engine.CalculatorEngine
import org.novaos.calculator.engine.CalculatorState

class CalculatorActivity : AppCompatActivity() {

    private lateinit var binding: ActivityCalculatorBinding
    private lateinit var historyStore: CalcHistoryStore

    private var state: CalculatorState = CalculatorState()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)

        binding = ActivityCalculatorBinding.inflate(layoutInflater)
        setContentView(binding.root)

        historyStore = CalcHistoryStore(this)

        applyEdgeToEdgeInsets()
        bindKeypad()
        render()
    }

    private fun applyEdgeToEdgeInsets() {
        val baseLeft = binding.calculatorRoot.paddingLeft
        val baseTop = binding.calculatorRoot.paddingTop
        val baseRight = binding.calculatorRoot.paddingRight
        val baseBottom = binding.calculatorRoot.paddingBottom

        ViewCompat.setOnApplyWindowInsetsListener(binding.calculatorRoot) { view, insets ->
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

    private fun bindKeypad() {
        val digitButtons = listOf(
            binding.btn0 to '0',
            binding.btn1 to '1',
            binding.btn2 to '2',
            binding.btn3 to '3',
            binding.btn4 to '4',
            binding.btn5 to '5',
            binding.btn6 to '6',
            binding.btn7 to '7',
            binding.btn8 to '8',
            binding.btn9 to '9'
        )
        digitButtons.forEach { (button, digit) ->
            button.setOnClickListener {
                updateState(CalculatorEngine.inputDigit(state, digit))
            }
        }

        binding.btnDecimal.setOnClickListener {
            updateState(CalculatorEngine.inputDecimal(state))
        }
        binding.btnClear.setOnClickListener {
            updateState(CalculatorEngine.clear())
        }
        binding.btnDelete.setOnClickListener {
            updateState(CalculatorEngine.deleteLast(state))
        }
        binding.btnToggleSign.setOnClickListener {
            updateState(CalculatorEngine.toggleSign(state))
        }
        binding.btnPercent.setOnClickListener {
            updateState(CalculatorEngine.applyPercent(state))
        }
        binding.btnAdd.setOnClickListener {
            updateState(CalculatorEngine.inputOperator(state, CalcOperator.ADD))
        }
        binding.btnSubtract.setOnClickListener {
            updateState(CalculatorEngine.inputOperator(state, CalcOperator.SUBTRACT))
        }
        binding.btnMultiply.setOnClickListener {
            updateState(CalculatorEngine.inputOperator(state, CalcOperator.MULTIPLY))
        }
        binding.btnDivide.setOnClickListener {
            updateState(CalculatorEngine.inputOperator(state, CalcOperator.DIVIDE))
        }
        binding.btnEquals.setOnClickListener {
            val next = CalculatorEngine.evaluate(state)
            next.lastCompletedEntry?.let { historyStore.record(it) }
            updateState(next)
        }
        binding.historyButton.setOnClickListener {
            showHistoryDialog()
        }
    }

    private fun updateState(next: CalculatorState) {
        state = next
        render()
    }

    private fun render() {
        binding.expressionText.text = state.expression
        binding.displayText.text = when (state.error) {
            CalcError.DIVIDE_BY_ZERO -> getString(R.string.error_divide_by_zero)
            CalcError.INVALID_OPERATION -> getString(R.string.error_invalid_operation)
            null -> state.display
        }
    }

    private fun showHistoryDialog() {
        val entries = historyStore.loadHistory()
        if (entries.isEmpty()) {
            MaterialAlertDialogBuilder(this)
                .setTitle(R.string.history_dialog_title)
                .setMessage(R.string.history_empty_message)
                .setPositiveButton(R.string.close_label, null)
                .show()
            return
        }

        val labels = entries.map { "${it.expression} = ${it.result}" }.toTypedArray()
        MaterialAlertDialogBuilder(this)
            .setTitle(R.string.history_dialog_title)
            .setItems(labels) { dialog, index ->
                val chosen = entries[index]
                updateState(CalculatorEngine.loadValue(chosen.result))
                dialog.dismiss()
            }
            .setNeutralButton(R.string.history_clear_label) { _, _ ->
                historyStore.clear()
                Toast.makeText(this, R.string.history_cleared_toast, Toast.LENGTH_SHORT).show()
            }
            .setNegativeButton(R.string.close_label, null)
            .show()
    }
}
