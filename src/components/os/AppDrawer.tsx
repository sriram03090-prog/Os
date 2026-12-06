import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Search, X } from 'lucide-react';
import { useOS } from '../../context/OSContext';
import { SYSTEM_APPS } from '../../data/osCatalog';
import { filterApps } from '../../utils/osLogic';
import type { AppCategory } from '../../types/os';
import { AppIconGlyph } from './AppIcon';

const CATEGORIES: ('All' | AppCategory)[] = [
  'All',
  'Productivity',
  'Utilities',
  'Media',
  'System',
];

export const AppDrawer: React.FC = () => {
  const { state, setDrawerOpen, openApp } = useOS();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | AppCategory>('All');

  const filtered = useMemo(
    () => filterApps(SYSTEM_APPS, query, selectedCategory),
    [query, selectedCategory]
  );

  const groupedByCategory = useMemo(() => {
    const order: AppCategory[] = ['Productivity', 'Utilities', 'Media', 'System'];
    return order
      .map((cat) => ({
        category: cat,
        apps: filtered.filter((a) => a.category === cat),
      }))
      .filter((g) => g.apps.length > 0);
  }, [filtered]);

  return (
    <motion.div
      key="nova-app-drawer"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      role="dialog"
      aria-modal="true"
      aria-label="NOVA OS App Drawer"
      className="fixed inset-x-0 top-10 bottom-0 z-40 bg-slate-950/88 backdrop-blur-2xl text-white flex flex-col"
    >
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-3 flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-tight">Applications</h2>
            <p className="text-xs text-slate-400">
              {SYSTEM_APPS.length} built-in offline tools in NOVA OS 1.0
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close App Drawer"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps by name or tool (e.g. Calculator, Notes, Files)..."
            aria-label="Search applications"
            autoFocus
            className="w-full h-12 pl-11 pr-11 rounded-2xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--nova-accent)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] rounded-xl text-slate-300 hover:text-white flex items-center justify-center"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Application categories"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--nova-accent)] text-white shadow-sm'
                    : 'bg-white/10 text-slate-300 hover:bg-white/15 hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Categorized Applications Grid */}
      <div className="flex-1 overflow-y-auto nova-scroll px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-5xl mx-auto space-y-7 pt-2">
          {filtered.length === 0 ? (
            <div className="py-16 text-center rounded-3xl border border-dashed border-white/15">
              <p className="text-sm font-medium text-slate-200">
                No applications match &ldquo;{query}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedCategory('All');
                }}
                className="mt-4 min-h-[40px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition-colors"
              >
                Show all applications
              </button>
            </div>
          ) : (
            groupedByCategory.map((group) => (
              <section key={group.category} aria-label={`${group.category} applications`}>
                <h3 className="font-display text-xs font-semibold text-slate-400 tracking-wide mb-3">
                  {group.category}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {group.apps.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => openApp(app.id)}
                      className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-left active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <AppIconGlyph
                        appId={app.id}
                        shape={state.settings.iconShape}
                        styleMode={state.settings.iconStyle}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-sm font-semibold text-white">
                          {app.name}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-400 line-clamp-1">
                          {app.description}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
};
