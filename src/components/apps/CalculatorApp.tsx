import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Delete, History, Trash2 } from 'lucide-react';
import { useOS } from '../../context/OSContext';
import {
  backspaceDigit,
  clearAll,
  evaluateEquals,
  INITIAL_CALCULATOR_STATE,
  inputDecimal,
  inputDigit,
  inputOperator,
  inputPercent,
  toggleSign,
  type CalcOperator,
  type CalculatorState,
} from '../../utils/calculatorEngine';
import { AppShell } from './AppShell';

export const CalculatorApp: React.FC = () => {
  const { state, addCalcHistory, clearCalcHistory } = useOS();
  const [calc, setCalc] = useState<CalculatorState>(INITIAL_CALCULATOR_STATE);
  const calcRef = React.useRef<CalculatorState>(calc);
  calcRef.current = calc;

  const [showMobileHistory, setShowMobileHistory] = useState(false);
  const [copied, setCopied] = useState(false);

  const commitState = useCallback(
    (updater: (prev: CalculatorState) => CalculatorState) => {
      const next = updater(calcRef.current);
      calcRef.current = next;
      setCalc(next);
      if (next.lastCompleted) {
        addCalcHistory(next.lastCompleted.expression, next.lastCompleted.result);
      }
    },
    [addCalcHistory]
  );

  const handleDigit = useCallback(
    (d: string) => commitState((s) => inputDigit(s, d)),
    [commitState]
  );
  const handleOp = useCallback(
    (op: CalcOperator) => commitState((s) => inputOperator(s, op)),
    [commitState]
  );
  const handleEquals = useCallback(
    () => commitState((s) => evaluateEquals(s)),
    [commitState]
  );
  const handleDecimal = useCallback(
    () => commitState((s) => inputDecimal(s)),
    [commitState]
  );
  const handleClear = useCallback(() => {
    calcRef.current = clearAll();
    setCalc(calcRef.current);
  }, []);
  const handleBackspace = useCallback(
    () => commitState((s) => backspaceDigit(s)),
    [commitState]
  );
  const handleNegate = useCallback(
    () => commitState((s) => toggleSign(s)),
    [commitState]
  );
  const handlePercent = useCallback(
    () => commitState((s) => inputPercent(s)),
    [commitState]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (/^\d$/.test(e.key)) handleDigit(e.key);
      else if (e.key === '.') handleDecimal();
      else if (e.key === '+') handleOp('+');
      else if (e.key === '-') handleOp('-');
      else if (e.key === '*') handleOp('×');
      else if (e.key === '/') {
        e.preventDefault();
        handleOp('÷');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEquals();
      } else if (e.key === 'Backspace') handleBackspace();
      else if (e.key === 'Escape') handleClear();
      else if (e.key === '%') handlePercent();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleDigit,
    handleDecimal,
    handleOp,
    handleEquals,
    handleBackspace,
    handleClear,
    handlePercent,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(calc.display);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const reuseHistoryValue = (val: string) => {
    const next = {
      ...INITIAL_CALCULATOR_STATE,
      display: val,
    };
    calcRef.current = next;
    setCalc(next);
    setShowMobileHistory(false);
  };

  const keys: {
    label: string;
    ariaLabel?: string;
    variant: 'utility' | 'operator' | 'digit' | 'equals';
    span?: boolean;
    onClick: () => void;
  }[] = [
    { label: 'AC', ariaLabel: 'All clear', variant: 'utility', onClick: handleClear },
    { label: '±', ariaLabel: 'Toggle sign', variant: 'utility', onClick: handleNegate },
    { label: '%', ariaLabel: 'Percent', variant: 'utility', onClick: handlePercent },
    { label: '÷', ariaLabel: 'Divide', variant: 'operator', onClick: () => handleOp('÷') },
    { label: '7', variant: 'digit', onClick: () => handleDigit('7') },
    { label: '8', variant: 'digit', onClick: () => handleDigit('8') },
    { label: '9', variant: 'digit', onClick: () => handleDigit('9') },
    { label: '×', ariaLabel: 'Multiply', variant: 'operator', onClick: () => handleOp('×') },
    { label: '4', variant: 'digit', onClick: () => handleDigit('4') },
    { label: '5', variant: 'digit', onClick: () => handleDigit('5') },
    { label: '6', variant: 'digit', onClick: () => handleDigit('6') },
    { label: '-', ariaLabel: 'Subtract', variant: 'operator', onClick: () => handleOp('-') },
    { label: '1', variant: 'digit', onClick: () => handleDigit('1') },
    { label: '2', variant: 'digit', onClick: () => handleDigit('2') },
    { label: '3', variant: 'digit', onClick: () => handleDigit('3') },
    { label: '+', ariaLabel: 'Add', variant: 'operator', onClick: () => handleOp('+') },
    { label: '0', variant: 'digit', span: true, onClick: () => handleDigit('0') },
    { label: '.', ariaLabel: 'Decimal point', variant: 'digit', onClick: handleDecimal },
    { label: '=', ariaLabel: 'Equals', variant: 'equals', onClick: handleEquals },
  ];

  return (
    <AppShell
      title="Calculator"
      subtitle="Standard precision · Keyboard supported"
      headerActions={
        <>
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-500" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowMobileHistory((p) => !p)}
            aria-label="Toggle calculation history"
            className="lg:hidden min-h-[40px] min-w-[40px] rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
          >
            <History className="w-4 h-4" aria-hidden="true" />
          </button>
        </>
      }
    >
      <div className="flex-1 min-h-0 max-w-5xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start overflow-y-auto nova-scroll">
        {/* Main Calculator Body */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Display Panel */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-right flex flex-col justify-end min-h-[150px]">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 min-h-[20px]">
              <button
                type="button"
                onClick={handleBackspace}
                aria-label="Backspace"
                className="min-h-[36px] min-w-[36px] -ml-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400"
              >
                <Delete className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="font-mono-num truncate" data-testid="calc-expression">
                {calc.expression || 'Ready'}
              </span>
            </div>
            <output
              aria-live="polite"
              data-testid="calc-display"
              className={`mt-2 block font-mono-num font-semibold tracking-tight break-all ${
                calc.error
                  ? 'text-2xl text-rose-500'
                  : calc.display.length > 9
                  ? 'text-3xl sm:text-4xl text-slate-900 dark:text-white'
                  : 'text-5xl sm:text-6xl text-slate-900 dark:text-white'
              }`}
            >
              {calc.display}
            </output>
          </div>

          {/* Keypad Grid */}
          <div className="grid grid-cols-4 gap-3">
            {keys.map((k) => {
              let styleClass =
                'bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800';
              if (k.variant === 'utility') {
                styleClass =
                  'bg-slate-200/80 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100';
              } else if (k.variant === 'operator') {
                styleClass =
                  calc.operator === k.label && calc.waitingForOperand
                    ? 'bg-[var(--nova-accent)] text-white shadow-md'
                    : 'bg-[var(--nova-accent-soft)] text-[var(--nova-accent)] hover:opacity-90 border border-transparent';
              } else if (k.variant === 'equals') {
                styleClass =
                  'bg-[var(--nova-accent)] hover:bg-[var(--nova-accent-hover)] text-white shadow-md';
              }

              return (
                <button
                  key={k.label}
                  type="button"
                  aria-label={k.ariaLabel ?? k.label}
                  onClick={k.onClick}
                  className={`h-16 sm:h-[72px] rounded-2xl font-display text-xl sm:text-2xl font-medium tabular-nums active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nova-accent)] ${
                    k.span ? 'col-span-2 text-left pl-7' : ''
                  } ${styleClass}`}
                >
                  {k.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* History Sidebar */}
        <aside
          aria-label="Calculation history"
          className={`lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col ${
            showMobileHistory ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-sm font-semibold">History</h2>
            {state.calcHistory.length > 0 && (
              <button
                type="button"
                onClick={clearCalcHistory}
                className="min-h-[36px] px-2.5 rounded-lg text-xs font-medium text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>

          <div className="mt-3 flex-1 overflow-y-auto nova-scroll space-y-2">
            {state.calcHistory.length === 0 ? (
              <p className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                Completed calculations are saved here locally.
              </p>
            ) : (
              state.calcHistory.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => reuseHistoryValue(item.result)}
                  className="w-full text-right p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
                >
                  <div className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                    {item.expression}
                  </div>
                  <div className="font-mono-num text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
                    = {item.result}
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>
      </div>
    </AppShell>
  );
};
