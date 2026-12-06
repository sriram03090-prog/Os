import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  ExternalLink,
  Keyboard,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useOS } from '../../context/OSContext';
import type { BookmarkItem } from '../../types/os';
import { AppShell } from './AppShell';

type BrowserTab = 'start' | 'guide' | 'shortcuts';

function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export const BrowserApp: React.FC = () => {
  const { state, addBookmark, deleteBookmark } = useOS();
  const [activeTab, setActiveTab] = useState<BrowserTab>('start');
  const [filterQuery, setFilterQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | BookmarkItem['category']>('All');

  // Add Bookmark state
  const [showAdd, setShowAdd] = useState(false);
  const [bmTitle, setBmTitle] = useState('');
  const [bmUrl, setBmUrl] = useState('');
  const [bmCategory, setBmCategory] = useState<BookmarkItem['category']>('Workspace');
  const [bmError, setBmError] = useState('');

  const filteredBookmarks = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    return state.bookmarks.filter((b) => {
      const catOk = categoryFilter === 'All' || b.category === categoryFilter;
      if (!catOk) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.url.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q)
      );
    });
  }, [state.bookmarks, filterQuery, categoryFilter]);

  const handleAddBookmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bmTitle.trim() || !bmUrl.trim()) {
      setBmError('Please provide both a title and a URL.');
      return;
    }
    const normalized = normalizeUrl(bmUrl);
    try {
      new URL(normalized);
    } catch {
      setBmError('Please enter a valid web address (e.g. example.com).');
      return;
    }
    addBookmark({
      title: bmTitle.trim(),
      url: normalized,
      category: bmCategory,
      description: 'Saved workspace web shortcut',
    });
    setBmTitle('');
    setBmUrl('');
    setBmError('');
    setShowAdd(false);
  };

  return (
    <AppShell
      title="Browser"
      subtitle="Web shortcut hub & offline NOVA OS reference"
      headerActions={
        <button
          type="button"
          onClick={() => setShowAdd((p) => !p)}
          className="min-h-[40px] px-3.5 rounded-xl bg-[var(--nova-accent)] hover:bg-[var(--nova-accent-hover)] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Shortcut</span>
        </button>
      }
    >
      <div className="flex-1 min-h-0 max-w-5xl w-full mx-auto px-4 sm:px-6 py-4 flex flex-col gap-5 overflow-y-auto nova-scroll">
        {/* Browser Tabs */}
        <div
          role="tablist"
          aria-label="Browser views"
          className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-200/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0"
        >
          {(
            [
              { id: 'start', label: 'Start Page', Icon: Compass },
              { id: 'guide', label: 'NOVA OS Guide', Icon: BookOpen },
              { id: 'shortcuts', label: 'Shortcuts', Icon: Keyboard },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Add Bookmark Form */}
        {showAdd && (
          <form
            onSubmit={handleAddBookmark}
            className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
          >
            <h2 className="font-display text-sm font-semibold">Add Web Shortcut</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                aria-label="Shortcut title"
                placeholder="Site name"
                value={bmTitle}
                onChange={(e) => {
                  setBmTitle(e.target.value);
                  setBmError('');
                }}
                className="h-10 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm"
              />
              <input
                type="text"
                aria-label="Shortcut URL"
                placeholder="https://example.com"
                value={bmUrl}
                onChange={(e) => {
                  setBmUrl(e.target.value);
                  setBmError('');
                }}
                className="h-10 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm"
              />
              <select
                aria-label="Shortcut category"
                value={bmCategory}
                onChange={(e) => setBmCategory(e.target.value as BookmarkItem['category'])}
                className="h-10 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm"
              >
                <option value="Workspace">Workspace</option>
                <option value="Reference">Reference</option>
                <option value="Tools">Tools</option>
              </select>
            </div>
            {bmError && (
              <p role="alert" className="text-xs text-rose-500">
                {bmError}
              </p>
            )}
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="min-h-[40px] px-4 rounded-xl bg-[var(--nova-accent)] text-white text-xs font-semibold"
              >
                Save Shortcut
              </button>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="min-h-[40px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* START PAGE TAB */}
        {activeTab === 'start' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  placeholder="Filter saved shortcuts or enter a web address..."
                  aria-label="Search bookmarks or URL"
                  className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--nova-accent)]"
                />
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {(['All', 'Workspace', 'Reference', 'Tools'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`min-h-[40px] px-3 rounded-xl text-xs font-medium whitespace-nowrap ${
                      categoryFilter === cat
                        ? 'bg-[var(--nova-accent)] text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filterQuery.trim().includes('.') && !filterQuery.trim().includes(' ') && (
              <div className="p-4 rounded-2xl bg-[var(--nova-accent-soft)] border border-[var(--nova-accent)]/30 flex items-center justify-between gap-3">
                <span className="text-xs font-medium truncate">
                  Open external URL: <strong className="font-mono">{normalizeUrl(filterQuery)}</strong>
                </span>
                <a
                  href={normalizeUrl(filterQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] px-3.5 rounded-xl bg-[var(--nova-accent)] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <span>Open Tab</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pb-6">
              {filteredBookmarks.map((bm) => (
                <div
                  key={bm.id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{bm.category}</span>
                      <button
                        type="button"
                        onClick={() => deleteBookmark(bm.id)}
                        aria-label={`Remove shortcut ${bm.title}`}
                        className="p-1 text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <h3 className="mt-1 font-display text-sm font-semibold">{bm.title}</h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {bm.description}
                    </p>
                  </div>
                  <a
                    href={bm.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[38px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium inline-flex items-center justify-between gap-2 transition-colors"
                  >
                    <span className="truncate font-mono text-[11px]">{bm.url.replace(/^https?:\/\//, '')}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* NOVA OS GUIDE TAB */}
        {activeTab === 'guide' && (
          <article className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5 max-w-3xl">
            <h2 className="font-display text-xl font-semibold">Welcome to NOVA OS 1.0</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              NOVA OS 1.0 is an original mobile operating system interface built as an offline-ready Progressive Web App. Every built-in tool stores its state locally on your device so you can capture notes, plan your month, organize demo files, and personalize your workspace with zero sign-in friction.
            </p>
            <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <div>
                <h3 className="font-display font-semibold text-slate-900 dark:text-white">
                  1. Multi-Page Home &amp; Long-Press Customization
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Swipe or tap the page indicator to switch between Home Page 1 and Page 2. Press and hold any open home area (or tap Customize) to toggle widgets and add or remove shortcuts.
                </p>
              </div>
              <div>
                <h3 className="font-display font-semibold text-slate-900 dark:text-white">
                  2. Quick Settings &amp; Notification Centre
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Tap the top-right Controls button in the Status Bar to adjust visual brightness, toggle Dark Mode, experiment with connectivity prototypes, and expand or clear notifications.
                </p>
              </div>
              <div>
                <h3 className="font-display font-semibold text-slate-900 dark:text-white">
                  3. Installing on Android
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Open Settings &gt; PWA &amp; Offline to install NOVA OS 1.0 directly onto your Android home screen in standalone mode.
                </p>
              </div>
            </div>
          </article>
        )}

        {/* SHORTCUTS TAB */}
        {activeTab === 'shortcuts' && (
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-w-2xl">
            <h2 className="font-display text-base font-semibold mb-4">
              Keyboard &amp; Gesture Shortcuts
            </h2>
            <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
              {[
                { key: 'Enter / Space (Lock Screen)', action: 'Open Demo PIN keypad or unlock workspace' },
                { key: '0–9 & Backspace (Lock Screen)', action: 'Type 4-digit Demo PIN directly' },
                { key: 'Long-press Home Canvas', action: 'Enter Home Screen Customization Mode' },
                { key: '0–9, +, -, *, /, Enter (Calculator)', action: 'Compute calculations with keyboard' },
                { key: 'Bottom Home Gesture Bar', action: 'Exit any active system app back to Home Screen' },
              ].map((item) => (
                <div key={item.key} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <dt className="font-mono text-xs font-semibold text-[var(--nova-accent)]">
                    {item.key}
                  </dt>
                  <dd className="text-slate-600 dark:text-slate-300">{item.action}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </AppShell>
  );
};
