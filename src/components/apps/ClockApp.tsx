import React, { useEffect, useRef, useState } from 'react';
import { Bell, Flag, Globe, Pause, Play, Plus, RotateCcw, Timer, Trash2 } from 'lucide-react';
import { useOS } from '../../context/OSContext';
import { formatClockDisplay } from '../../utils/osLogic';
import { AppShell } from './AppShell';

type ClockTab = 'world' | 'alarms' | 'stopwatch' | 'timer';

const WORLD_CITIES = [
  { city: 'San Francisco', timeZone: 'America/Los_Angeles' },
  { city: 'New York', timeZone: 'America/New_York' },
  { city: 'London', timeZone: 'Europe/London' },
  { city: 'Zurich', timeZone: 'Europe/Zurich' },
  { city: 'Tokyo', timeZone: 'Asia/Tokyo' },
  { city: 'Sydney', timeZone: 'Australia/Sydney' },
];

function formatStopwatch(ms: number): string {
  const mins = Math.floor(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  const centis = Math.floor((ms % 1000) / 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
}

function formatTimerSecs(totalSecs: number): string {
  const m = Math.floor(totalSecs / 60);
  const s = totalSecs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ClockApp: React.FC = () => {
  const { state, now, addAlarm, toggleAlarm, deleteAlarm, pushNotification } = useOS();
  const [tab, setTab] = useState<ClockTab>('world');

  // Alarm form state
  const [alarmTime, setAlarmTime] = useState('08:30');
  const [alarmLabel, setAlarmLabel] = useState('');

  // Stopwatch state
  const [swRunning, setSwRunning] = useState(false);
  const [swElapsed, setSwElapsed] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const swStartRef = useRef<number | null>(null);

  // Timer state
  const [timerDuration, setTimerDuration] = useState(300); // 5 min default
  const [timerRemaining, setTimerRemaining] = useState(300);
  const [timerRunning, setTimerRunning] = useState(false);
  const [customMinutes, setCustomMinutes] = useState('5');
  const [timerFinishedNotice, setTimerFinishedNotice] = useState(false);

  // Stopwatch tick
  useEffect(() => {
    if (!swRunning) return;
    swStartRef.current = performance.now() - swElapsed;
    let rafId = 0;
    const step = () => {
      if (swStartRef.current !== null) {
        setSwElapsed(performance.now() - swStartRef.current);
      }
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [swRunning]);

  // Timer countdown tick
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerRemaining((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerFinishedNotice(true);
          pushNotification({
            appId: 'clock',
            appName: 'Clock',
            title: 'Timer Finished',
            summary: `Your ${Math.round(timerDuration / 60) || 1}-minute timer has completed.`,
            details: 'Countdown timer completed inside NOVA OS Clock. Open Clock to start a new session.',
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerDuration, pushNotification]);

  const handleCreateAlarm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alarmTime) return;
    addAlarm({
      time: alarmTime,
      label: alarmLabel.trim() || 'Alarm',
      enabled: true,
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    });
    setAlarmLabel('');
  };

  const applyTimerPreset = (seconds: number) => {
    setTimerRunning(false);
    setTimerFinishedNotice(false);
    setTimerDuration(seconds);
    setTimerRemaining(seconds);
  };

  const { time, period } = formatClockDisplay(now, state.settings.clock24h);
  const timerProgress = timerDuration > 0 ? timerRemaining / timerDuration : 0;

  return (
    <AppShell title="Clock" subtitle="World clock, alarms, stopwatch, and timer">
      <div className="flex-1 min-h-0 flex flex-col max-w-5xl w-full mx-auto px-4 sm:px-6 py-4 gap-5 overflow-y-auto nova-scroll">
        {/* Segmented Tab Bar */}
        <div
          role="tablist"
          aria-label="Clock modes"
          className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-slate-200/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0"
        >
          {(
            [
              { id: 'world', label: 'World', Icon: Globe },
              { id: 'alarms', label: 'Alarms', Icon: Bell },
              { id: 'stopwatch', label: 'Stopwatch', Icon: Flag },
              { id: 'timer', label: 'Timer', Icon: Timer },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(id)}
                className={`min-h-[42px] px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* World Clock Tab */}
        {tab === 'world' && (
          <div className="space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Local Time ·{' '}
                {now.toLocaleDateString(undefined, {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
              <div className="mt-2 flex items-baseline justify-center gap-2">
                <span className="font-mono-num text-5xl sm:text-6xl font-semibold tracking-tight">
                  {time}
                </span>
                <span className="font-mono-num text-lg text-slate-400">
                  :{String(now.getSeconds()).padStart(2, '0')}
                </span>
                {period && (
                  <span className="font-display text-lg font-medium text-slate-500 dark:text-slate-400">
                    {period}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {WORLD_CITIES.map((item) => {
                const cityTime = new Intl.DateTimeFormat(undefined, {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: !state.settings.clock24h,
                  timeZone: item.timeZone,
                }).format(now);
                const cityDay = new Intl.DateTimeFormat(undefined, {
                  weekday: 'short',
                  timeZone: item.timeZone,
                }).format(now);
                return (
                  <div
                    key={item.city}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-display text-sm font-semibold">{item.city}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{cityDay}</div>
                    </div>
                    <div className="font-mono-num text-xl font-semibold">{cityTime}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Alarms Tab */}
        {tab === 'alarms' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleCreateAlarm}
              className="lg:col-span-5 p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
            >
              <h2 className="font-display text-sm font-semibold">Add Alarm</h2>
              <div>
                <label htmlFor="alarm-time" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Time
                </label>
                <input
                  id="alarm-time"
                  type="time"
                  value={alarmTime}
                  onChange={(e) => setAlarmTime(e.target.value)}
                  required
                  className="w-full h-11 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-num text-sm"
                />
              </div>
              <div>
                <label htmlFor="alarm-label" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Label
                </label>
                <input
                  id="alarm-label"
                  type="text"
                  value={alarmLabel}
                  onChange={(e) => setAlarmLabel(e.target.value)}
                  placeholder="Morning focus, Standup..."
                  className="w-full h-11 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-[var(--nova-accent)] hover:bg-[var(--nova-accent-hover)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Save Alarm</span>
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {state.alarms.length === 0 ? (
                <div className="p-10 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-500">
                  No alarms configured.
                </div>
              ) : (
                state.alarms.map((alarm) => (
                  <div
                    key={alarm.id}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="font-mono-num text-2xl font-semibold">{alarm.time}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {alarm.label} · {alarm.days.join(', ')}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={alarm.enabled}
                        aria-label={`Toggle alarm ${alarm.label}`}
                        onClick={() => toggleAlarm(alarm.id)}
                        className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center ${
                          alarm.enabled
                            ? 'bg-[var(--nova-accent)] justify-end'
                            : 'bg-slate-300 dark:bg-slate-700 justify-start'
                        }`}
                      >
                        <span className="w-5 h-5 rounded-full bg-white shadow" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAlarm(alarm.id)}
                        aria-label={`Delete alarm ${alarm.label}`}
                        className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Stopwatch Tab */}
        {tab === 'stopwatch' && (
          <div className="max-w-xl w-full mx-auto space-y-6">
            <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
              <div className="font-mono-num text-5xl sm:text-6xl font-semibold tracking-tight">
                {formatStopwatch(swElapsed)}
              </div>
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setSwRunning((r) => !r)}
                  className="min-h-[48px] px-6 rounded-2xl bg-[var(--nova-accent)] hover:bg-[var(--nova-accent-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  {swRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{swRunning ? 'Pause' : 'Start'}</span>
                </button>
                <button
                  type="button"
                  disabled={!swRunning}
                  onClick={() => setLaps((prev) => [swElapsed, ...prev])}
                  className="min-h-[48px] px-5 rounded-2xl bg-slate-200 dark:bg-slate-800 disabled:opacity-40 text-sm font-medium inline-flex items-center gap-2"
                >
                  <Flag className="w-4 h-4" />
                  <span>Lap</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSwRunning(false);
                    setSwElapsed(0);
                    setLaps([]);
                  }}
                  aria-label="Reset stopwatch"
                  className="min-h-[48px] min-w-[48px] rounded-2xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {laps.length > 0 && (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                {laps.map((lapMs, idx) => (
                  <div key={idx} className="px-4 py-3 flex items-center justify-between text-sm">
                    <span className="text-slate-500 dark:text-slate-400">
                      Lap {laps.length - idx}
                    </span>
                    <span className="font-mono-num font-semibold">{formatStopwatch(lapMs)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Timer Tab */}
        {tab === 'timer' && (
          <div className="max-w-xl w-full mx-auto space-y-5">
            <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col items-center">
              {/* Progress Ring */}
              <div className="relative w-48 h-48 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    className="text-slate-200 dark:text-slate-800"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="var(--nova-accent)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={326.7}
                    strokeDashoffset={326.7 * (1 - timerProgress)}
                    className="transition-all duration-300"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono-num text-4xl font-semibold">
                    {formatTimerSecs(timerRemaining)}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {timerFinishedNotice ? 'Completed' : timerRunning ? 'Running' : 'Ready'}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (timerRemaining === 0) setTimerRemaining(timerDuration);
                    setTimerFinishedNotice(false);
                    setTimerRunning((r) => !r);
                  }}
                  className="min-h-[48px] px-6 rounded-2xl bg-[var(--nova-accent)] hover:bg-[var(--nova-accent-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{timerRunning ? 'Pause' : 'Start Timer'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyTimerPreset(timerDuration)}
                  aria-label="Reset timer"
                  className="min-h-[48px] min-w-[48px] rounded-2xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {/* Presets */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                {[
                  { label: '1 min', secs: 60 },
                  { label: '5 min', secs: 300 },
                  { label: '10 min', secs: 600 },
                  { label: '25 min', secs: 1500 },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => applyTimerPreset(p.secs)}
                    className="min-h-[38px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium"
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Custom minutes */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const mins = Math.max(1, Math.min(180, Number(customMinutes) || 1));
                  applyTimerPreset(mins * 60);
                }}
                className="mt-4 flex items-center gap-2"
              >
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(e.target.value)}
                  aria-label="Custom timer minutes"
                  className="w-20 h-10 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-num text-sm text-center"
                />
                <button
                  type="submit"
                  className="min-h-[40px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Set minutes
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
};
