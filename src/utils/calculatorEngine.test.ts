import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_CALCULATOR_STATE,
  inputDigit,
  inputDecimal,
  inputOperator,
  evaluateEquals,
  toggleSign,
  inputPercent,
  backspaceDigit,
  clearAll,
} from './calculatorEngine';

test('calculator performs basic multiplication and records history item', () => {
  let s = INITIAL_CALCULATOR_STATE;
  s = inputDigit(s, '2');
  s = inputDigit(s, '4');
  s = inputOperator(s, '×');
  s = inputDigit(s, '5');
  s = evaluateEquals(s);

  assert.equal(s.display, '120');
  assert.equal(s.error, false);
  assert.deepEqual(s.lastCompleted, { expression: '24 × 5', result: '120' });
});

test('calculator eliminates IEEE-754 floating-point drift on 0.1 + 0.2', () => {
  let s = INITIAL_CALCULATOR_STATE;
  s = inputDigit(s, '0');
  s = inputDecimal(s);
  s = inputDigit(s, '1');
  s = inputOperator(s, '+');
  s = inputDigit(s, '0');
  s = inputDecimal(s);
  s = inputDigit(s, '2');
  s = evaluateEquals(s);

  assert.equal(s.display, '0.3');
});

test('calculator handles division by zero gracefully and recovers on next digit', () => {
  let s = INITIAL_CALCULATOR_STATE;
  s = inputDigit(s, '9');
  s = inputOperator(s, '÷');
  s = inputDigit(s, '0');
  s = evaluateEquals(s);

  assert.equal(s.error, true);
  assert.equal(s.display, 'Cannot divide by 0');

  s = inputDigit(s, '7');
  assert.equal(s.error, false);
  assert.equal(s.display, '7');
});

test('calculator supports chaining, sign toggle, percent, backspace, and clear', () => {
  let s = INITIAL_CALCULATOR_STATE;
  s = inputDigit(s, '2');
  s = inputDigit(s, '0');
  s = inputDigit(s, '0');
  s = inputOperator(s, '+');
  s = inputDigit(s, '1');
  s = inputDigit(s, '5');
  s = inputPercent(s); // 15% of 200 = 30
  assert.equal(s.display, '30');

  s = evaluateEquals(s);
  assert.equal(s.display, '230');

  s = toggleSign(s);
  assert.equal(s.display, '-230');

  s = backspaceDigit({ ...s, waitingForOperand: false });
  assert.equal(s.display, '-23');

  s = clearAll();
  assert.equal(s.display, '0');
});
