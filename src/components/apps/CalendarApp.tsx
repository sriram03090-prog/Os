import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Plus, Trash2 } from 'lucide-react';
import { useOS } from '../../context/OSContext';
import { formatDateKey } from '../../data/osCatalog';
import { buildCalendarMonthGrid } from '../../utils/osLogic';
import type { CalendarEvent } from '../../types/os';
import { AppShell } from './AppShell';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarApp: React.FC = () => {
  const { state, now, addCalendarEvent, deleteCalendarEvent } = useOS();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(formatDateKey(now));

  // New Event form
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('11:00');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<CalendarEvent['category']>('Work');
  const [formError, setFormError] = useState('');

  const cells = useMemo(
    () => buildCalendarMonthGrid(viewYear, viewMonth, now),
    [viewYear, viewMonth, now]
  );

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const evt of state.calendarEvents) {
      const list = map.get(evt.date) ?? [];
      list.push(evt);
      map.set(evt.date, list);
    }
    return map;
  }, [state.calendarEvents]);

  const selectedEvents = eventsByDate.get(selectedDate) ?? [];

  const monthHeading = new Date(viewYear, viewMonth, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  const stepMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const goToday = () => {
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDate(formatDateKey(now));
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter an event title.');
      return;
    }
    setFormError('');
    addCalendarEvent({
      date: selectedDate,
      time,
      title: title.trim(),
      location: location.trim() || 'Workspace',
      notes: '',
      category,
    });
    setTitle('');
    setLocation('');
  };

  return (
    <AppShell
      title="Calendar"
      subtitle="Monthly schedule saved locally"
      headerActions={
        <button
          type="button"
          onClick={goToday}
          className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold transition-colors"
        >
          Today
        </button>
      }
    >
      <div className="flex-1 min-h-0 max-w-6xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-y-auto nova-scroll">
        {/* Month Grid */}
        <section
          aria-label="Month calendar"
          className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 mb-5">
            <h2 className="font-display text-lg font-semibold">{monthHeading}</h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => stepMonth(-1)}
                aria-label="Previous month"
                className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => stepMonth(1)}
                aria-label="Next month"
                className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1">
                {w}
              </div>
            ))}
          </div>

          {/* 42-Day Grid */}
          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell) => {
              const hasEvents = (eventsByDate.get(cell.dateKey)?.length ?? 0) > 0;
              const isSelected = selectedDate === cell.dateKey;
              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateKey)}
                  aria-label={`${cell.dateKey}${hasEvents ? ', has scheduled events' : ''}`}
                  aria-pressed={isSelected}
                  className={`min-h-[48px] sm:min-h-[56px] rounded-2xl flex flex-col items-center justify-center gap-1 text-sm font-mono-num transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nova-accent)] ${
                    isSelected
                      ? 'bg-[var(--nova-accent)] text-white font-semibold shadow-sm'
                      : cell.isToday
                      ? 'bg-[var(--nova-accent-soft)] text-[var(--nova-accent)] font-semibold'
                      : cell.inCurrentMonth
                      ? 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100'
                      : 'text-slate-400 dark:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <span>{cell.dayNumber}</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      hasEvents
                        ? isSelected
                          ? 'bg-white'
                          : 'bg-[var(--nova-accent)]'
                        : 'bg-transparent'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* Agenda & New Event Panel */}
        <section
          aria-label="Selected day agenda"
          className="lg:col-span-5 space-y-5"
        >
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
            <h2 className="font-display text-sm font-semibold">
              Schedule for <span className="font-mono-num">{selectedDate}</span>
            </h2>
            <div className="mt-4 space-y-2.5">
              {selectedEvents.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  No events scheduled for this day.
                </p>
              ) : (
                selectedEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono-num font-semibold text-[var(--nova-accent)]">
                          {evt.time}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{evt.category}</span>
                      </div>
                      <h3 className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                        {evt.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" aria-hidden="true" />
                        <span>{evt.location}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteCalendarEvent(evt.id)}
                      aria-label={`Delete event ${evt.title}`}
                      className="min-h-[38px] min-w-[38px] rounded-xl text-slate-400 hover:text-rose-500 hover:bg-slate-200/60 dark:hover:bg-slate-700 flex items-center justify-center shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Add Event Form */}
          <form
            onSubmit={handleAddEvent}
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3.5"
          >
            <h3 className="font-display text-sm font-semibold">Add Event</h3>
            <div>
              <label htmlFor="evt-title" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Event Title
              </label>
              <input
                id="evt-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder="Design review, Focus block..."
                className="w-full h-11 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
              {formError && (
                <p role="alert" className="mt-1 text-xs text-rose-500">
                  {formError}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="evt-time" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Time
                </label>
                <input
                  id="evt-time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-num text-sm"
                />
              </div>
              <div>
                <label htmlFor="evt-category" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Category
                </label>
                <select
                  id="evt-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CalendarEvent['category'])}
                  className="w-full h-11 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                >
                  <option value="Work">Work</option>
                  <option value="Focus">Focus</option>
                  <option value="Personal">Personal</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="evt-location" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Location (optional)
              </label>
              <input
                id="evt-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Studio, Desk, Remote..."
                className="w-full h-11 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[var(--nova-accent)] hover:bg-[var(--nova-accent-hover)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Schedule Event</span>
            </button>
          </form>
        </section>
      </div>
    </AppShell>
  );
};
