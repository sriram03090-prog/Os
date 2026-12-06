import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import type {
  AlarmItem,
  AppId,
  BookmarkItem,
  CalcHistoryItem,
  CalendarEvent,
  FileEntry,
  HomeWidgetId,
  NoteItem,
  NOVAState,
  OSNotification,
  OSSettings,
  QuickSettingsState,
} from '../types/os';
import { ACCENT_COLORS, createInitialState, WALLPAPERS } from '../data/osCatalog';
import {
  deleteFileEntryRecursive,
  dismissNotificationById,
  NOVA_STORAGE_KEY,
  sanitizeLoadedState,
  toggleNotificationExpanded,
} from '../utils/osLogic';

interface OSContextValue {
  state: NOVAState;
  now: Date;
  isLocked: boolean;
  activeApp: AppId | null;
  shadeOpen: boolean;
  drawerOpen: boolean;
  openFolderId: string | null;
  editMode: boolean;
  homePage: number;
  swReady: boolean;
  unlock: () => void;
  lockDevice: () => void;
  openApp: (id: AppId) => void;
  closeApp: () => void;
  setShadeOpen: (open: boolean) => void;
  setDrawerOpen: (open: boolean) => void;
  setOpenFolderId: (id: string | null) => void;
  setEditMode: (editing: boolean) => void;
  setHomePage: (page: number) => void;
  updateSettings: (patch: Partial<OSSettings>) => void;
  updateQuickSettings: (patch: Partial<QuickSettingsState>) => void;
  toggleWidgetVisibility: (widgetId: HomeWidgetId) => void;
  toggleAppOnHomePage: (page: 0 | 1, appId: AppId) => void;
  renameFolder: (folderId: string, name: string) => void;
  pushNotification: (notif: Omit<OSNotification, 'id' | 'timestamp'>) => void;
  toggleNotification: (id: string) => void;
  dismissNotification: (id: string) => void;
  clearAllNotifications: () => void;
  upsertNote: (note: NoteItem) => void;
  deleteNote: (id: string) => void;
  addCalendarEvent: (evt: Omit<CalendarEvent, 'id'>) => void;
  deleteCalendarEvent: (id: string) => void;
  addAlarm: (alarm: Omit<AlarmItem, 'id'>) => void;
  toggleAlarm: (id: string) => void;
  deleteAlarm: (id: string) => void;
  createFileEntry: (entry: Omit<FileEntry, 'id' | 'updatedAt'>) => void;
  updateFileContent: (id: string, content: string) => void;
  renameFileEntry: (id: string, name: string) => void;
  deleteFileEntry: (id: string) => void;
  togglePhotoFavorite: (id: string) => void;
  setWallpaperFromUrl: (src: string, title: string) => void;
  addBookmark: (bm: Omit<BookmarkItem, 'id'>) => void;
  deleteBookmark: (id: string) => void;
  addCalcHistory: (expression: string, result: string) => void;
  clearCalcHistory: () => void;
  resetAllLocalData: () => void;
}

const OSContext = createContext<OSContextValue | null>(null);

function loadPersistedState(): NOVAState {
  try {
    const raw = window.localStorage.getItem(NOVA_STORAGE_KEY);
    if (!raw) return createInitialState();
    return sanitizeLoadedState(JSON.parse(raw));
  } catch {
    return createInitialState();
  }
}

export const OSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<NOVAState>(loadPersistedState);
  const [now, setNow] = useState<Date>(() => new Date());
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') !== '1';
  });
  const [activeApp, setActiveApp] = useState<AppId | null>(null);
  const [shadeOpen, setShadeOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openFolderId, setOpenFolderId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [homePage, setHomePage] = useState(0);
  const [swReady, setSwReady] = useState(false);

  // Register PWA service worker
  useEffect(() => {
    try {
      registerSW({
        immediate: true,
        onOfflineReady() {
          setSwReady(true);
        },
        onRegisteredSW() {
          setSwReady(true);
        },
      });
    } catch {
      // Safe fallback in restricted frames
    }
  }, []);

  // Live OS clock tick every second
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Persist OS state to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(NOVA_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Apply Dark/Light theme, Accent CSS tokens, Reduced Motion, and Theme-Color meta
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    if (state.settings.reducedMotion) {
      root.classList.add('nova-reduced-motion');
    } else {
      root.classList.remove('nova-reduced-motion');
    }

    const accentToken =
      ACCENT_COLORS.find((a) => a.id === state.settings.accent) ?? ACCENT_COLORS[0];
    root.style.setProperty('--nova-accent', accentToken.hex);
    root.style.setProperty('--nova-accent-hover', accentToken.hoverHex);
    root.style.setProperty('--nova-accent-soft', accentToken.softRgba);
    root.style.setProperty('--nova-accent-ring', accentToken.ringRgba);

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute(
        'content',
        state.settings.theme === 'dark' ? '#0f172a' : '#f8fafc'
      );
    }
  }, [state.settings.theme, state.settings.accent, state.settings.reducedMotion]);

  const unlock = useCallback(() => {
    setIsLocked(false);
  }, []);

  const lockDevice = useCallback(() => {
    setShadeOpen(false);
    setDrawerOpen(false);
    setOpenFolderId(null);
    setEditMode(false);
    setActiveApp(null);
    setIsLocked(true);
  }, []);

  const openApp = useCallback((id: AppId) => {
    setDrawerOpen(false);
    setShadeOpen(false);
    setOpenFolderId(null);
    setEditMode(false);
    setActiveApp(id);
  }, []);

  const closeApp = useCallback(() => {
    setActiveApp(null);
  }, []);

  const updateSettings = useCallback((patch: Partial<OSSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const updateQuickSettings = useCallback((patch: Partial<QuickSettingsState>) => {
    setState((prev) => {
      const next = { ...prev.quickSettings, ...patch };
      if (patch.airplaneMode === true) {
        next.wifi = false;
        next.bluetooth = false;
      }
      if (patch.wifi === true || patch.bluetooth === true) {
        next.airplaneMode = false;
      }
      return { ...prev, quickSettings: next };
    });
  }, []);

  const toggleWidgetVisibility = useCallback((widgetId: HomeWidgetId) => {
    setState((prev) => {
      const exists = prev.homeLayout.visibleWidgets.includes(widgetId);
      const visibleWidgets = exists
        ? prev.homeLayout.visibleWidgets.filter((w) => w !== widgetId)
        : [...prev.homeLayout.visibleWidgets, widgetId];
      return {
        ...prev,
        homeLayout: { ...prev.homeLayout, visibleWidgets },
      };
    });
  }, []);

  const toggleAppOnHomePage = useCallback((page: 0 | 1, appId: AppId) => {
    setState((prev) => {
      const key = page === 0 ? 'page1Apps' : 'page2Apps';
      const current = prev.homeLayout[key];
      const exists = current.includes(appId);
      const updated = exists ? current.filter((a) => a !== appId) : [...current, appId];
      return {
        ...prev,
        homeLayout: { ...prev.homeLayout, [key]: updated },
      };
    });
  }, []);

  const renameFolder = useCallback((folderId: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      homeLayout: {
        ...prev.homeLayout,
        folders: prev.homeLayout.folders.map((f) =>
          f.id === folderId ? { ...f, name: trimmed } : f
        ),
      },
    }));
  }, []);

  const pushNotification = useCallback(
    (notif: Omit<OSNotification, 'id' | 'timestamp'>) => {
      const item: OSNotification = {
        ...notif,
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: 'Just now',
        expanded: false,
        read: false,
      };
      setState((prev) => ({
        ...prev,
        notifications: [item, ...prev.notifications],
      }));
    },
    []
  );

  const toggleNotification = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: toggleNotificationExpanded(prev.notifications, id),
    }));
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: dismissNotificationById(prev.notifications, id),
    }));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setState((prev) => ({ ...prev, notifications: [] }));
  }, []);

  const upsertNote = useCallback((note: NoteItem) => {
    setState((prev) => {
      const exists = prev.notes.some((n) => n.id === note.id);
      const notes = exists
        ? prev.notes.map((n) => (n.id === note.id ? note : n))
        : [note, ...prev.notes];
      return { ...prev, notes };
    });
  }, []);

  const deleteNote = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  }, []);

  const addCalendarEvent = useCallback((evt: Omit<CalendarEvent, 'id'>) => {
    const item: CalendarEvent = {
      ...evt,
      id: `evt-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      calendarEvents: [...prev.calendarEvents, item].sort((a, b) =>
        `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
      ),
    }));
  }, []);

  const deleteCalendarEvent = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      calendarEvents: prev.calendarEvents.filter((e) => e.id !== id),
    }));
  }, []);

  const addAlarm = useCallback((alarm: Omit<AlarmItem, 'id'>) => {
    const item: AlarmItem = { ...alarm, id: `alarm-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      alarms: [...prev.alarms, item].sort((a, b) => a.time.localeCompare(b.time)),
    }));
  }, []);

  const toggleAlarm = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      alarms: prev.alarms.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)),
    }));
  }, []);

  const deleteAlarm = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      alarms: prev.alarms.filter((a) => a.id !== id),
    }));
  }, []);

  const createFileEntry = useCallback((entry: Omit<FileEntry, 'id' | 'updatedAt'>) => {
    const item: FileEntry = {
      ...entry,
      id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      updatedAt: 'Just now',
    };
    setState((prev) => ({
      ...prev,
      files: [item, ...prev.files],
    }));
  }, []);

  const updateFileContent = useCallback((id: string, content: string) => {
    setState((prev) => ({
      ...prev,
      files: prev.files.map((f) =>
        f.id === id
          ? {
              ...f,
              content,
              sizeBytes: new Blob([content]).size,
              updatedAt: 'Just now',
            }
          : f
      ),
    }));
  }, []);

  const renameFileEntry = useCallback((id: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      files: prev.files.map((f) => (f.id === id ? { ...f, name: trimmed, updatedAt: 'Just now' } : f)),
    }));
  }, []);

  const deleteFileEntry = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      files: deleteFileEntryRecursive(prev.files, id),
    }));
  }, []);

  const togglePhotoFavorite = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      gallery: prev.gallery.map((p) => (p.id === id ? { ...p, favorite: !p.favorite } : p)),
    }));
  }, []);

  const setWallpaperFromUrl = useCallback(
    (src: string, title: string) => {
      const matched = WALLPAPERS.find((w) => w.src === src);
      if (matched) {
        updateSettings({ wallpaperId: matched.id });
      } else {
        updateSettings({ wallpaperId: `custom:${src}` });
      }
      pushNotification({
        appId: 'gallery',
        appName: 'Gallery',
        title: 'Wallpaper Updated',
        summary: `"${title}" is now set as your NOVA OS wallpaper.`,
        details:
          'Your wallpaper choice is saved locally and applied across both Lock Screen and Home Screen.',
      });
    },
    [pushNotification, updateSettings]
  );

  const addBookmark = useCallback((bm: Omit<BookmarkItem, 'id'>) => {
    const item: BookmarkItem = { ...bm, id: `bm-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      bookmarks: [item, ...prev.bookmarks],
    }));
  }, []);

  const deleteBookmark = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.filter((b) => b.id !== id),
    }));
  }, []);

  const addCalcHistory = useCallback((expression: string, result: string) => {
    const item: CalcHistoryItem = {
      id: `calc-${Date.now()}`,
      expression,
      result,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setState((prev) => ({
      ...prev,
      calcHistory: [item, ...prev.calcHistory].slice(0, 20),
    }));
  }, []);

  const clearCalcHistory = useCallback(() => {
    setState((prev) => ({ ...prev, calcHistory: [] }));
  }, []);

  const resetAllLocalData = useCallback(() => {
    try {
      window.localStorage.removeItem(NOVA_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setState(createInitialState());
    setHomePage(0);
    setEditMode(false);
    setOpenFolderId(null);
  }, []);

  const value = useMemo<OSContextValue>(
    () => ({
      state,
      now,
      isLocked,
      activeApp,
      shadeOpen,
      drawerOpen,
      openFolderId,
      editMode,
      homePage,
      swReady,
      unlock,
      lockDevice,
      openApp,
      closeApp,
      setShadeOpen,
      setDrawerOpen,
      setOpenFolderId,
      setEditMode,
      setHomePage,
      updateSettings,
      updateQuickSettings,
      toggleWidgetVisibility,
      toggleAppOnHomePage,
      renameFolder,
      pushNotification,
      toggleNotification,
      dismissNotification,
      clearAllNotifications,
      upsertNote,
      deleteNote,
      addCalendarEvent,
      deleteCalendarEvent,
      addAlarm,
      toggleAlarm,
      deleteAlarm,
      createFileEntry,
      updateFileContent,
      renameFileEntry,
      deleteFileEntry,
      togglePhotoFavorite,
      setWallpaperFromUrl,
      addBookmark,
      deleteBookmark,
      addCalcHistory,
      clearCalcHistory,
      resetAllLocalData,
    }),
    [
      state,
      now,
      isLocked,
      activeApp,
      shadeOpen,
      drawerOpen,
      openFolderId,
      editMode,
      homePage,
      swReady,
      unlock,
      lockDevice,
      openApp,
      closeApp,
      updateSettings,
      updateQuickSettings,
      toggleWidgetVisibility,
      toggleAppOnHomePage,
      renameFolder,
      pushNotification,
      toggleNotification,
      dismissNotification,
      clearAllNotifications,
      upsertNote,
      deleteNote,
      addCalendarEvent,
      deleteCalendarEvent,
      addAlarm,
      toggleAlarm,
      deleteAlarm,
      createFileEntry,
      updateFileContent,
      renameFileEntry,
      deleteFileEntry,
      togglePhotoFavorite,
      setWallpaperFromUrl,
      addBookmark,
      deleteBookmark,
      addCalcHistory,
      clearCalcHistory,
      resetAllLocalData,
    ]
  );

  return <OSContext.Provider value={value}>{children}</OSContext.Provider>;
};

export function useOS(): OSContextValue {
  const ctx = useContext(OSContext);
  if (!ctx) throw new Error('useOS must be used within OSProvider');
  return ctx;
}
