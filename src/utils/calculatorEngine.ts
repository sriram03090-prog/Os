export type CalcOperator = '+' | '-' | '×' | '÷';

export interface CalculatorState {
  display: string;
  previousValue: number | null;
  operator: CalcOperator | null;
  waitingForOperand: boolean;
  expression: string;
  error: boolean;
  lastCompleted: { expression: string; result: string } | null;
}

export const INITIAL_CALCULATOR_STATE: CalculatorState = {
  display: '0',
  previousValue: null,
  operator: null,
  waitingForOperand: false,
  expression: '',
  error: false,
  lastCompleted: null,
};

export function formatCalcNumber(value: number): string {
  if (!Number.isFinite(value)) return 'Error';
  // Avoid floating point precision noise like 0.1 + 0.2 = 0.30000000000000004
  const rounded = Number(value.toPrecision(12));
  if (Math.abs(rounded) >= 1e12 || (Math.abs(rounded) > 0 && Math.abs(rounded) < 1e-7)) {
    return rounded.toExponential(6).replace(/\.?0+e/, 'e');
  }
  return String(rounded);
}

export function computeBinary(a: number, b: number, op: CalcOperator): number | null {
  switch (op) {
    case '+':
      return a + b;
    case '-':
      return a - b;
    case '×':
      return a * b;
    case '÷':
      if (b === 0) return null;
      return a / b;
  }
}

export function inputDigit(state: CalculatorState, digit: string): CalculatorState {
  if (state.error) {
    return {
      ...INITIAL_CALCULATOR_STATE,
      display: digit,
    };
  }
  if (state.waitingForOperand) {
    return {
      ...state,
      display: digit,
      waitingForOperand: false,
      lastCompleted: null,
    };
  }
  if (state.display.replace('-', '').replace('.', '').length >= 12) {
    return state;
  }
  return {
    ...state,
    display: state.display === '0' ? digit : state.display + digit,
    lastCompleted: null,
  };
}

export function inputDecimal(state: CalculatorState): CalculatorState {
  if (state.error) {
    return { ...INITIAL_CALCULATOR_STATE, display: '0.' };
  }
  if (state.waitingForOperand) {
    return {
      ...state,
      display: '0.',
      waitingForOperand: false,
      lastCompleted: null,
    };
  }
  if (state.display.includes('.')) return state;
  return {
    ...state,
    display: state.display + '.',
    lastCompleted: null,
  };
}

export function inputOperator(state: CalculatorState, nextOp: CalcOperator): CalculatorState {
  if (state.error) return INITIAL_CALCULATOR_STATE;
  const inputVal = parseFloat(state.display);

  if (state.previousValue === null) {
    return {
      ...state,
      previousValue: inputVal,
      operator: nextOp,
      waitingForOperand: true,
      expression: `${formatCalcNumber(inputVal)} ${nextOp}`,
      lastCompleted: null,
    };
  }

  if (state.waitingForOperand && state.operator) {
    return {
      ...state,
      operator: nextOp,
      expression: `${formatCalcNumber(state.previousValue)} ${nextOp}`,
    };
  }

  if (state.operator) {
    const result = computeBinary(state.previousValue, inputVal, state.operator);
    if (result === null) {
      return {
        ...INITIAL_CALCULATOR_STATE,
        display: 'Cannot divide by 0',
        error: true,
      };
    }
    const formatted = formatCalcNumber(result);
    return {
      display: formatted,
      previousValue: result,
      operator: nextOp,
      waitingForOperand: true,
      expression: `${formatted} ${nextOp}`,
      error: false,
      lastCompleted: null,
    };
  }

  return state;
}

export function evaluateEquals(state: CalculatorState): CalculatorState {
  if (state.error) return INITIAL_CALCULATOR_STATE;
  if (state.operator === null || state.previousValue === null) {
    return state;
  }
  const currentVal = parseFloat(state.display);
  const result = computeBinary(state.previousValue, currentVal, state.operator);
  if (result === null) {
    return {
      ...INITIAL_CALCULATOR_STATE,
      display: 'Cannot divide by 0',
      error: true,
    };
  }
  const formatted = formatCalcNumber(result);
  const fullExpr = `${formatCalcNumber(state.previousValue)} ${state.operator} ${formatCalcNumber(currentVal)}`;
  return {
    display: formatted,
    previousValue: null,
    operator: null,
    waitingForOperand: true,
    expression: `${fullExpr} =`,
    error: false,
    lastCompleted: { expression: fullExpr, result: formatted },
  };
}

export function toggleSign(state: CalculatorState): CalculatorState {
  if (state.error) return INITIAL_CALCULATOR_STATE;
  const val = parseFloat(state.display);
  if (val === 0) return state;
  return {
    ...state,
    display: formatCalcNumber(-val),
  };
}

export function inputPercent(state: CalculatorState): CalculatorState {
  if (state.error) return INITIAL_CALCULATOR_STATE;
  const val = parseFloat(state.display);
  const next = state.previousValue !== null && (state.operator === '+' || state.operator === '-')
    ? (state.previousValue * val) / 100
    : val / 100;
  return {
    ...state,
    display: formatCalcNumber(next),
  };
}

export function backspaceDigit(state: CalculatorState): CalculatorState {
  if (state.error || state.waitingForOperand) return state;
  if (state.display.length <= 1 || (state.display.length === 2 && state.display.startsWith('-'))) {
    return { ...state, display: '0' };
  }
  return {
    ...state,
    display: state.display.slice(0, -1),
  };
}

export function clearAll(): CalculatorState {
  return INITIAL_CALCULATOR_STATE;
}
