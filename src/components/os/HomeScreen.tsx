import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Folder,
  HardDrive,
  LayoutGrid,
  Palette,
  Plus,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useOS } from '../../context/OSContext';
import { formatDateKey, SYSTEM_APPS } from '../../data/osCatalog';
import {
  computeWorkspaceStorageBytes,
  formatBytes,
  formatClockDisplay,
} from '../../utils/osLogic';
import type { AppId, HomeWidgetId } from '../../types/os';
import { AppIconGlyph, getShapeClass } from './AppIcon';

export const HomeScreen: React.FC = () => {
  const {
    state,
    now,
    homePage,
    setHomePage,
    editMode,
    setEditMode,
    openFolderId,
    setOpenFolderId,
    setDrawerOpen,
    openApp,
    toggleWidgetVisibility,
    toggleAppOnHomePage,
    renameFolder,
  } = useOS();

  const longPressTimer = useRef<number | null>(null);
  const pointerStartX = useRef<number | null>(null);
  const [folderNameDraft, setFolderNameDraft] = useState('');

  const { settings, homeLayout, notes, calendarEvents, files } = state;
  const { time, period } = formatClockDisplay(now, settings.clock24h);
  const todayKey = formatDateKey(now);

  const pinnedOrLatestNote = useMemo(
    () => notes.find((n) => n.pinned) ?? notes[0] ?? null,
    [notes]
  );

  const upcomingEvents = useMemo(() => {
    return calendarEvents
      .filter((e) => e.date >= todayKey)
      .slice(0, 2);
  }, [calendarEvents, todayKey]);

  const storageBytes = useMemo(() => {
    const notesBytes = notes.reduce((sum, n) => sum + n.title.length + n.content.length, 0);
    return computeWorkspaceStorageBytes(files, notesBytes);
  }, [files, notes]);

  const activeFolder = useMemo(
    () => homeLayout.folders.find((f) => f.id === openFolderId) ?? null,
    [homeLayout.folders, openFolderId]
  );

  const startLongPress = () => {
    if (longPressTimer.current) window.clearTimeout(longPressTimer.current);
    longPressTimer.current = window.setTimeout(() => {
      setEditMode(true);
    }, 520);
  };

  const cancelLongPress = () => {
    if (longPressTimer.current) {
      window.clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const handlePointerDownCanvas = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
    if ((e.target as HTMLElement).closest('button, input')) return;
    startLongPress();
  };

  const handlePointerUpCanvas = (e: React.PointerEvent<HTMLDivElement>) => {
    cancelLongPress();
    if (pointerStartX.current !== null) {
      const dx = e.clientX - pointerStartX.current;
      if (Math.abs(dx) > 70) {
        if (dx < 0 && homePage === 0) setHomePage(1);
        if (dx > 0 && homePage === 1) setHomePage(0);
      }
      pointerStartX.current = null;
    }
  };

  const currentPageApps = homePage === 0 ? homeLayout.page1Apps : homeLayout.page2Apps;
  const currentPageFolders = homeLayout.folders.filter((f) => f.page === homePage);

  const openFolderOverlay = (folderId: string, name: string) => {
    setFolderNameDraft(name);
    setOpenFolderId(folderId);
  };

  const renderAppTile = (appId: AppId, compact = false) => {
    const app = SYSTEM_APPS.find((a) => a.id === appId);
    if (!app) return null;
    return (
      <div key={appId} className="relative flex flex-col items-center">
        <button
          type="button"
          onClick={() => (editMode ? toggleAppOnHomePage(homePage as 0 | 1, appId) : openApp(appId))}
          onPointerDown={startLongPress}
          onPointerUp={cancelLongPress}
          onPointerLeave={cancelLongPress}
          aria-label={editMode ? `Remove ${app.name} from Home page` : `Open ${app.name}`}
          className={`group flex flex-col items-center gap-1.5 p-2 rounded-2xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
            editMode ? 'bg-white/10 ring-1 ring-white/20' : 'hover:bg-white/10 active:scale-95'
          }`}
        >
          <div className="relative">
            <AppIconGlyph
              appId={app.id}
              shape={settings.iconShape}
              styleMode={settings.iconStyle}
              size={compact ? 'sm' : 'md'}
            />
            {editMode && (
              <span
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shadow"
                aria-hidden="true"
              >
                <X className="w-3 h-3" />
              </span>
            )}
          </div>
          {settings.showIconLabels && !compact && (
            <span className="text-xs font-medium text-white drop-shadow-sm truncate max-w-[76px]">
              {app.shortName}
            </span>
          )}
        </button>
      </div>
    );
  };

  const widgetOptions: { id: HomeWidgetId; label: string }[] = [
    { id: 'clock', label: 'Clock' },
    { id: 'notes', label: 'Quick Note' },
    { id: 'calendar', label: 'Agenda' },
    { id: 'storage', label: 'Workspace' },
  ];

  return (
    <div
      onPointerDown={handlePointerDownCanvas}
      onPointerUp={handlePointerUpCanvas}
      onPointerCancel={cancelLongPress}
      className="relative z-10 flex-1 flex flex-col justify-between overflow-hidden"
    >
      {/* Home Customization Toolbar (Long-Press or Customize button) */}
      <AnimatePresence>
        {editMode && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="mx-4 sm:mx-6 mt-3 px-4 py-3 rounded-2xl bg-slate-950/80 backdrop-blur-2xl border border-white/15 text-white shadow-xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium">
                <SlidersHorizontal className="w-4 h-4 text-sky-400" aria-hidden="true" />
                <span>Customize Home Screen (Page {homePage + 1})</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openApp('settings')}
                  className="min-h-[36px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Palette className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Theme &amp; Wallpaper</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditMode(false)}
                  className="min-h-[36px] px-3.5 rounded-xl bg-[var(--nova-accent)] hover:bg-[var(--nova-accent-hover)] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Done</span>
                </button>
              </div>
            </div>

            {/* Widget toggles + Add app shortcuts */}
            <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400 mr-1">Widgets:</span>
              {widgetOptions.map((w) => {
                const active = homeLayout.visibleWidgets.includes(w.id);
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => toggleWidgetVisibility(w.id)}
                    aria-pressed={active}
                    className={`min-h-[34px] px-2.5 rounded-lg font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[var(--nova-accent)] text-white'
                        : 'bg-white/10 text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    {w.label}
                  </button>
                );
              })}

              <span className="text-slate-400 ml-2 mr-1">Add to Page {homePage + 1}:</span>
              {SYSTEM_APPS.filter((a) => !currentPageApps.includes(a.id)).map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => toggleAppOnHomePage(homePage as 0 | 1, a.id)}
                  className="min-h-[34px] px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-100 inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                >
                  <Plus className="w-3 h-3" aria-hidden="true" />
                  <span>{a.shortName}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Home Screen Paged Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 overflow-y-auto nova-scroll">
        <AnimatePresence mode="wait">
          {homePage === 0 ? (
            <motion.div
              key="home-page-1"
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              {/* Widgets Grid (Page 1) */}
              {(homeLayout.visibleWidgets.includes('clock') ||
                homeLayout.visibleWidgets.includes('notes') ||
                homeLayout.visibleWidgets.includes('calendar')) && (
                <section
                  aria-label="Home Screen Widgets"
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4"
                >
                  {/* Clock & Date Widget */}
                  {homeLayout.visibleWidgets.includes('clock') && (
                    <button
                      type="button"
                      onClick={() => openApp('clock')}
                      className="text-left p-4 sm:p-5 rounded-3xl bg-slate-950/55 hover:bg-slate-950/65 backdrop-blur-xl border border-white/15 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white flex flex-col justify-between min-h-[112px] sm:min-h-[140px]"
                    >
                      <div className="flex items-center justify-between text-xs text-white/75">
                        <span>
                          {now.toLocaleDateString(undefined, {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        <span>Clock</span>
                      </div>
                      <div className="mt-2 sm:mt-3 flex items-baseline gap-1.5">
                        <span className="font-display text-3xl sm:text-5xl font-semibold tracking-tight tabular-nums">
                          {time}
                        </span>
                        {period && (
                          <span className="text-sm font-medium text-white/75">{period}</span>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs text-white/70">
                        {state.alarms.filter((a) => a.enabled).length} active alarm
                        {state.alarms.filter((a) => a.enabled).length === 1 ? '' : 's'}
                      </p>
                    </button>
                  )}

                  {/* Quick Note Widget */}
                  {homeLayout.visibleWidgets.includes('notes') && (
                    <button
                      type="button"
                      onClick={() => openApp('notes')}
                      className="text-left p-4 sm:p-5 rounded-3xl bg-slate-950/55 hover:bg-slate-950/65 backdrop-blur-xl border border-white/15 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white flex flex-col justify-between min-h-[108px] sm:min-h-[140px]"
                    >
                      <div className="flex items-center justify-between text-xs text-white/75">
                        <span className="inline-flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                          <span>Pinned Note</span>
                        </span>
                        <span>{notes.length} notes</span>
                      </div>
                      <div className="mt-2">
                        <h3 className="font-display text-sm font-semibold text-white truncate">
                          {pinnedOrLatestNote ? pinnedOrLatestNote.title : 'Create a note'}
                        </h3>
                        <p className="mt-1 text-xs text-white/75 line-clamp-2 leading-relaxed">
                          {pinnedOrLatestNote
                            ? pinnedOrLatestNote.content
                            : 'Tap to jot down tasks or ideas locally.'}
                        </p>
                      </div>
                    </button>
                  )}

                  {/* Calendar Agenda Widget */}
                  {homeLayout.visibleWidgets.includes('calendar') && (
                    <button
                      type="button"
                      onClick={() => openApp('calendar')}
                      className="text-left p-4 sm:p-5 rounded-3xl bg-slate-950/55 hover:bg-slate-950/65 backdrop-blur-xl border border-white/15 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white flex flex-col justify-between min-h-[108px] sm:min-h-[140px] md:col-span-2 lg:col-span-1"
                    >
                      <div className="flex items-center justify-between text-xs text-white/75">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarIcon className="w-3.5 h-3.5 text-rose-300" aria-hidden="true" />
                          <span>Upcoming Agenda</span>
                        </span>
                        <span>Calendar</span>
                      </div>
                      <div className="mt-2 space-y-1.5">
                        {upcomingEvents.length === 0 ? (
                          <p className="text-xs text-white/75">No upcoming events scheduled.</p>
                        ) : (
                          upcomingEvents.map((evt) => (
                            <div key={evt.id} className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-medium text-white truncate">{evt.title}</span>
                              <span className="font-mono-num text-white/70 shrink-0">
                                {evt.time}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </button>
                  )}
                </section>
              )}

              {/* App Icons & Folders Grid (Page 1) */}
              <section aria-label="Page 1 Applications and Folders">
                <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3 sm:gap-4 justify-items-center">
                  {currentPageApps.map((appId) => renderAppTile(appId))}

                  {/* Folders on Page 1 */}
                  {currentPageFolders.map((folder) => (
                    <div key={folder.id} className="flex flex-col items-center">
                      <button
                        type="button"
                        onClick={() => openFolderOverlay(folder.id, folder.name)}
                        aria-label={`Open ${folder.name} folder`}
                        className="flex flex-col items-center gap-1.5 p-2 rounded-2xl hover:bg-white/10 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      >
                        <span
                          className={`w-12 h-12 sm:w-14 sm:h-14 p-1.5 bg-slate-950/55 backdrop-blur-xl border border-white/20 grid grid-cols-2 gap-1 place-items-center shadow-md ${getShapeClass(
                            settings.iconShape
                          )}`}
                        >
                          {folder.apps.slice(0, 4).map((aid) => (
                            <AppIconGlyph
                              key={aid}
                              appId={aid}
                              shape={settings.iconShape}
                              styleMode={settings.iconStyle}
                              size="xs"
                            />
                          ))}
                        </span>
                        {settings.showIconLabels && (
                          <span className="text-xs font-medium text-white drop-shadow-sm truncate max-w-[76px]">
                            {folder.name}
                          </span>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </motion.div>
          ) : (
            <motion.div
              key="home-page-2"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              {/* Workspace Storage & Media Summary Widget (Page 2) */}
              {homeLayout.visibleWidgets.includes('storage') && (
                <section aria-label="Workspace Overview Widget" className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => openApp('files')}
                    className="text-left p-5 rounded-3xl bg-slate-950/55 hover:bg-slate-950/65 backdrop-blur-xl border border-white/15 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <div className="flex items-center justify-between text-xs text-white/75">
                      <span className="inline-flex items-center gap-1.5">
                        <HardDrive className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                        <span>Local Workspace Storage</span>
                      </span>
                      <span className="font-mono-num">{formatBytes(storageBytes)} used</span>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-3 text-left">
                      <div>
                        <div className="font-display text-xl font-semibold tabular-nums">
                          {notes.length}
                        </div>
                        <div className="text-xs text-white/70">Notes</div>
                      </div>
                      <div>
                        <div className="font-display text-xl font-semibold tabular-nums">
                          {files.filter((f) => f.type !== 'folder').length}
                        </div>
                        <div className="text-xs text-white/70">Files</div>
                      </div>
                      <div>
                        <div className="font-display text-xl font-semibold tabular-nums">
                          {calendarEvents.length}
                        </div>
                        <div className="text-xs text-white/70">Events</div>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => openApp('gallery')}
                    className="text-left p-5 rounded-3xl bg-slate-950/55 hover:bg-slate-950/65 backdrop-blur-xl border border-white/15 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-xs text-white/75">Media Library</div>
                      <div className="mt-1 font-display text-base font-semibold">
                        Gallery &amp; Wallpapers
                      </div>
                      <p className="mt-1 text-xs text-white/70">
                        {state.gallery.length} local items · {state.gallery.filter((g) => g.favorite).length} favorites
                      </p>
                    </div>
                    <div className="flex -space-x-2 shrink-0">
                      {state.gallery.slice(0, 3).map((photo) => (
                        <img
                          key={photo.id}
                          src={photo.src}
                          alt={photo.title}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-xl object-cover border border-white/25 shadow"
                        />
                      ))}
                    </div>
                  </button>
                </section>
              )}

              {/* App Icons & Folders Grid (Page 2) */}
              <section aria-label="Page 2 Applications and Folders">
                <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-3 sm:gap-4 justify-items-center">
                  {currentPageApps.map((appId) => renderAppTile(appId))}

                  {currentPageFolders.map((folder) => (
                    <div key={folder.id} className="flex flex-col items-center">
                      <button
                        type="button"
                        onClick={() => openFolderOverlay(folder.id, folder.name)}
                        aria-label={`Open ${folder.name} folder`}
                        className="flex flex-col items-center gap-1.5 p-2 rounded-2xl hover:bg-white/10 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      >
                        <span
                          className={`w-12 h-12 sm:w-14 sm:h-14 p-1.5 bg-slate-950/55 backdrop-blur-xl border border-white/20 grid grid-cols-2 gap-1 place-items-center shadow-md ${getShapeClass(
                            settings.iconShape
                          )}`}
                        >
                          {folder.apps.slice(0, 4).map((aid) => (
                            <AppIconGlyph
                              key={aid}
                              appId={aid}
                              shape={settings.iconShape}
                              styleMode={settings.iconStyle}
                              size="xs"
                            />
                          ))}
                        </span>
                        {settings.showIconLabels && (
                          <span className="text-xs font-medium text-white drop-shadow-sm truncate max-w-[76px]">
                            {folder.name}
                          </span>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Page Indicator + Customize Trigger + Bottom Dock */}
      <div className="relative z-20 px-4 pb-4 pb-safe flex flex-col items-center gap-2.5">
        {/* Multi-page Switcher & Edit Shortcut */}
        <div className="flex items-center gap-3 text-white">
          <button
            type="button"
            onClick={() => setHomePage(0)}
            disabled={homePage === 0}
            aria-label="Previous home page"
            className="min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center hover:bg-white/15 disabled:opacity-35 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2" role="tablist" aria-label="Home screen pages">
            {[0, 1].map((idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={homePage === idx}
                aria-label={`Home page ${idx + 1}`}
                onClick={() => setHomePage(idx)}
                className={`h-2 rounded-full transition-all ${
                  homePage === idx ? 'w-6 bg-white' : 'w-2 bg-white/45 hover:bg-white/75'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setHomePage(1)}
            disabled={homePage === 1}
            aria-label="Next home page"
            className="min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center hover:bg-white/15 disabled:opacity-35 transition-colors"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setEditMode(!editMode)}
            className="ml-2 min-h-[34px] px-3 rounded-xl bg-slate-950/45 hover:bg-slate-950/65 border border-white/15 text-xs font-medium text-white/90 transition-colors whitespace-nowrap"
          >
            {editMode ? 'Done' : 'Customize'}
          </button>
        </div>

        {/* Floating Frosted OS Dock */}
        <nav
          aria-label="Application Dock"
          className="px-3 py-2 rounded-[26px] bg-slate-950/60 backdrop-blur-2xl border border-white/15 shadow-2xl flex items-center gap-2 sm:gap-3"
        >
          {homeLayout.dockApps.map((appId) => {
            const app = SYSTEM_APPS.find((a) => a.id === appId);
            if (!app) return null;
            return (
              <button
                key={appId}
                type="button"
                onClick={() => openApp(appId)}
                aria-label={`Launch ${app.name} from Dock`}
                title={app.name}
                className="min-h-[48px] min-w-[48px] p-1 rounded-2xl hover:-translate-y-0.5 active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white flex items-center justify-center"
              >
                <AppIconGlyph
                  appId={appId}
                  shape={settings.iconShape}
                  styleMode={settings.iconStyle}
                  size="sm"
                />
              </button>
            );
          })}

          <div className="w-px h-7 bg-white/20 mx-0.5" aria-hidden="true" />

          {/* App Drawer Button */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open App Drawer"
            title="All Apps"
            className={`min-h-[48px] min-w-[48px] p-1 bg-white/15 hover:bg-white/25 text-white active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white flex items-center justify-center ${getShapeClass(
              settings.iconShape
            )}`}
          >
            <LayoutGrid className="w-5 h-5" aria-hidden="true" />
          </button>
        </nav>
      </div>

      {/* Interactive App Folder Modal Overlay */}
      <AnimatePresence>
        {activeFolder && (
          <motion.div
            key="folder-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenFolderId(null)}
            className="fixed inset-0 z-40 bg-slate-950/65 backdrop-blur-xl flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-label={`${activeFolder.name} folder`}
              className="w-full max-w-sm rounded-3xl bg-slate-900/95 border border-white/15 p-6 text-white shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <Folder className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
                  <input
                    type="text"
                    aria-label="Folder name"
                    value={folderNameDraft}
                    onChange={(e) => {
                      setFolderNameDraft(e.target.value);
                      renameFolder(activeFolder.id, e.target.value);
                    }}
                    className="w-full bg-transparent font-display text-base font-semibold text-white border-b border-transparent focus:border-white/40 focus:outline-none py-0.5"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setOpenFolderId(null)}
                  aria-label="Close folder"
                  className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-white/10 flex items-center justify-center"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-4">
                {activeFolder.apps.map((aid) => {
                  const app = SYSTEM_APPS.find((a) => a.id === aid);
                  if (!app) return null;
                  return (
                    <button
                      key={aid}
                      type="button"
                      onClick={() => openApp(aid)}
                      className="flex flex-col items-center gap-2 p-2.5 rounded-2xl hover:bg-white/10 active:scale-95 transition-all"
                    >
                      <AppIconGlyph
                        appId={aid}
                        shape={settings.iconShape}
                        styleMode={settings.iconStyle}
                        size="md"
                      />
                      <span className="text-xs font-medium text-slate-100">{app.shortName}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
