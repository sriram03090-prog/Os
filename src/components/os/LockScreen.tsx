import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronUp, Delete, Lock, ShieldCheck, Unlock } from 'lucide-react';
import { useOS } from '../../context/OSContext';
import { formatClockDisplay, validatePinAttempt } from '../../utils/osLogic';
import { WallpaperLayer } from './AppIcon';

export const LockScreen: React.FC = () => {
  const { state, now, unlock } = useOS();
  const [showPinPad, setShowPinPad] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [shaking, setShaking] = useState(false);

  const { time, period } = formatClockDisplay(now, state.settings.clock24h);
  const formattedDate = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const handleUnlockTrigger = useCallback(() => {
    if (!state.settings.pinEnabled) {
      unlock();
      return;
    }
    setShowPinPad(true);
    setPinError('');
  }, [state.settings.pinEnabled, unlock]);

  const submitPin = useCallback(
    (candidate: string) => {
      if (validatePinAttempt(candidate, state.settings.demoPin)) {
        setPinError('');
        setPinInput('');
        setShowPinPad(false);
        unlock();
      } else {
        setPinError(`Incorrect PIN. Demo PIN is ${state.settings.demoPin}.`);
        setShaking(true);
        window.setTimeout(() => {
          setShaking(false);
          setPinInput('');
        }, 420);
      }
    },
    [state.settings.demoPin, unlock]
  );

  const handleDigit = useCallback(
    (d: string) => {
      if (shaking) return;
      setPinError('');
      setPinInput((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + d;
        if (next.length === 4) {
          window.setTimeout(() => submitPin(next), 90);
        }
        return next;
      });
    },
    [shaking, submitPin]
  );

  const handleBackspace = useCallback(() => {
    setPinError('');
    setPinInput((prev) => prev.slice(0, -1));
  }, []);

  // Keyboard support for PIN entry and Enter/Space unlock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!showPinPad) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleUnlockTrigger();
        }
        return;
      }
      if (/^\d$/.test(e.key)) {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Escape') {
        setShowPinPad(false);
        setPinInput('');
        setPinError('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showPinPad, handleDigit, handleBackspace, handleUnlockTrigger]);

  const previewNotifications = state.notifications.slice(0, 2);

  return (
    <motion.section
      key="nova-lockscreen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -48, scale: 1.02 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      aria-label="NOVA OS Lock Screen"
      className="fixed inset-0 z-50 flex flex-col text-white overflow-hidden"
    >
      <WallpaperLayer wallpaperId={state.settings.wallpaperId} dimmed={showPinPad} blurred={showPinPad} />

      {/* Top Lock Indicator */}
      <div className="relative z-10 h-12 px-6 pt-safe flex items-center justify-between text-xs font-medium text-white/85">
        <span className="font-display tracking-tight">NOVA OS 1.0</span>
        <span className="inline-flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Locked</span>
        </span>
      </div>

      {/* Main Adaptive Composition */}
      <div className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-6 py-6 sm:py-10 flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-8 overflow-y-auto nova-scroll">
        {/* Clock & Date + Lock Screen Notifications */}
        <div
          className={`flex flex-col items-center lg:items-start text-center lg:text-left ${
            showPinPad ? 'lg:col-span-6' : 'lg:col-span-7'
          }`}
        >
          <p className="text-sm sm:text-base font-medium text-white/85 tracking-wide">
            {formattedDate}
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <h1 className="font-display font-semibold text-6xl sm:text-7xl lg:text-8xl tracking-tight tabular-nums text-white drop-shadow-sm">
              {time}
            </h1>
            {period && (
              <span className="font-display text-xl sm:text-2xl font-medium text-white/80">
                {period}
              </span>
            )}
          </div>

          {/* Lock Screen Notification Previews */}
          {previewNotifications.length > 0 && (
            <div className="mt-8 w-full max-w-md space-y-2.5 text-left">
              {previewNotifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={handleUnlockTrigger}
                  className="w-full text-left px-4 py-3.5 rounded-2xl bg-slate-950/55 hover:bg-slate-950/70 backdrop-blur-xl border border-white/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-white/70">
                    <span className="font-medium text-white/90">{item.appName}</span>
                    <span>{item.timestamp}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-white truncate">{item.title}</p>
                  <p className="text-xs text-white/75 truncate">{item.summary}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Unlock Action / Demo PIN Keypad */}
        <div
          className={`mt-auto lg:mt-0 flex flex-col items-center justify-center ${
            showPinPad ? 'lg:col-span-6' : 'lg:col-span-5'
          }`}
        >
          <AnimatePresence mode="wait">
            {!showPinPad ? (
              <motion.div
                key="unlock-prompt"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2 }}
                className="w-full max-w-xs flex flex-col items-center gap-4 pb-6 lg:pb-0"
              >
                <button
                  type="button"
                  onClick={handleUnlockTrigger}
                  className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-white text-slate-950 hover:bg-slate-100 active:scale-[0.98] font-display font-semibold text-sm flex items-center justify-center gap-2.5 shadow-xl shadow-slate-950/30 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {state.settings.pinEnabled ? (
                    <>
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>Unlock with PIN</span>
                    </>
                  ) : (
                    <>
                      <Unlock className="w-4 h-4" aria-hidden="true" />
                      <span>Unlock NOVA OS</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleUnlockTrigger}
                  className="inline-flex items-center gap-1.5 text-xs text-white/75 hover:text-white transition-colors min-h-[40px] px-3"
                >
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {state.settings.pinEnabled
                      ? `Tap or press Enter · Demo PIN ${state.settings.demoPin}`
                      : 'Tap or press Enter to open workspace'}
                  </span>
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="pin-pad"
                initial={{ opacity: 0, scale: 0.96, y: 16 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: 0,
                  x: shaking ? [0, -10, 10, -8, 8, 0] : 0,
                }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ duration: 0.24 }}
                className="w-full max-w-[320px] p-6 rounded-3xl bg-slate-950/70 backdrop-blur-2xl border border-white/15 shadow-2xl"
              >
                <div className="text-center">
                  <h2 className="font-display text-base font-semibold text-white">
                    Enter Demo PIN
                  </h2>
                  <p className="mt-1 text-xs text-white/70">
                    Demo PIN: <span className="font-mono-num text-white/95">{state.settings.demoPin}</span>
                  </p>
                </div>

                {/* 4 PIN Indicators */}
                <div
                  className="mt-5 flex items-center justify-center gap-4"
                  aria-label={`Entered ${pinInput.length} of 4 digits`}
                >
                  {[0, 1, 2, 3].map((slot) => {
                    const filled = slot < pinInput.length;
                    return (
                      <span
                        key={slot}
                        className={`w-3.5 h-3.5 rounded-full border transition-all duration-150 ${
                          filled
                            ? 'bg-white border-white scale-110'
                            : 'bg-transparent border-white/40'
                        }`}
                      />
                    );
                  })}
                </div>

                {pinError ? (
                  <p role="alert" className="mt-3 text-center text-xs text-rose-300 font-medium">
                    {pinError}
                  </p>
                ) : (
                  <p className="mt-3 text-center text-xs text-white/50">
                    Local workspace lock prototype
                  </p>
                )}

                {/* Numeric Keypad */}
                <div className="mt-5 grid grid-cols-3 gap-3">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                    <button
                      key={digit}
                      type="button"
                      onClick={() => handleDigit(digit)}
                      className="h-14 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-display text-xl font-medium tabular-nums transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      {digit}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      setShowPinPad(false);
                      setPinInput('');
                      setPinError('');
                    }}
                    className="h-14 rounded-2xl bg-transparent hover:bg-white/10 text-xs font-medium text-white/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDigit('0')}
                    className="h-14 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-display text-xl font-medium tabular-nums transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    0
                  </button>

                  <button
                    type="button"
                    onClick={handleBackspace}
                    aria-label="Delete last digit"
                    className="h-14 rounded-2xl bg-transparent hover:bg-white/10 text-white/85 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <Delete className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.section>
  );
};
