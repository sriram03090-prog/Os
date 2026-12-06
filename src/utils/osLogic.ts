import type {
  AppDefinition,
  AppId,
  FileEntry,
  NOVAState,
  OSNotification,
} from '../types/os';
import { createInitialState, formatDateKey } from '../data/osCatalog';

export const NOVA_STORAGE_KEY = 'nova_os_1_0_state_v1';

export function validatePinAttempt(entered: string, expected: string): boolean {
  return entered.length === 4 && entered === expected;
}

export function isValidNewPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

export function filterApps(
  apps: AppDefinition[],
  query: string,
  category: string
): AppDefinition[] {
  const q = query.trim().toLowerCase();
  return apps.filter((app) => {
    const matchesCategory = category === 'All' || app.category === category;
    if (!matchesCategory) return false;
    if (!q) return true;
    return (
      app.name.toLowerCase().includes(q) ||
      app.category.toLowerCase().includes(q) ||
      app.description.toLowerCase().includes(q) ||
      app.keywords.some((k) => k.toLowerCase().includes(q))
    );
  });
}

export interface CalendarCell {
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
}

export function buildCalendarMonthGrid(
  year: number,
  monthIndex: number,
  today: Date = new Date()
): CalendarCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const startDayOfWeek = firstOfMonth.getDay(); // 0 = Sun
  const todayKey = formatDateKey(today);

  const cells: CalendarCell[] = [];
  const startDate = new Date(year, monthIndex, 1 - startDayOfWeek);

  for (let i = 0; i < 42; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    const key = formatDateKey(d);
    cells.push({
      dateKey: key,
      dayNumber: d.getDate(),
      inCurrentMonth: d.getMonth() === monthIndex,
      isToday: key === todayKey,
    });
  }
  return cells;
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getFileBreadcrumbs(
  files: FileEntry[],
  currentFolderId: string | null
): FileEntry[] {
  const trail: FileEntry[] = [];
  let cursor = currentFolderId;
  const visited = new Set<string>();
  while (cursor && !visited.has(cursor)) {
    visited.add(cursor);
    const entry = files.find((f) => f.id === cursor);
    if (!entry) break;
    trail.unshift(entry);
    cursor = entry.parentId;
  }
  return trail;
}

export function deleteFileEntryRecursive(
  files: FileEntry[],
  targetId: string
): FileEntry[] {
  const toDelete = new Set<string>([targetId]);
  let expanded = true;
  while (expanded) {
    expanded = false;
    for (const f of files) {
      if (f.parentId && toDelete.has(f.parentId) && !toDelete.has(f.id)) {
        toDelete.add(f.id);
        expanded = true;
      }
    }
  }
  return files.filter((f) => !toDelete.has(f.id));
}

export function computeWorkspaceStorageBytes(files: FileEntry[], notesTextBytes: number): number {
  const fileBytes = files.reduce((acc, f) => acc + (f.type === 'folder' ? 0 : f.sizeBytes), 0);
  return fileBytes + notesTextBytes;
}

export function toggleNotificationExpanded(
  notifications: OSNotification[],
  id: string
): OSNotification[] {
  return notifications.map((n) =>
    n.id === id ? { ...n, expanded: !n.expanded, read: true } : n
  );
}

export function dismissNotificationById(
  notifications: OSNotification[],
  id: string
): OSNotification[] {
  return notifications.filter((n) => n.id !== id);
}

export function sanitizeLoadedState(raw: unknown): NOVAState {
  const fallback = createInitialState();
  if (!raw || typeof raw !== 'object') return fallback;
  const parsed = raw as Partial<NOVAState>;

  const validAppIds = new Set<AppId>([
    'calculator',
    'clock',
    'calendar',
    'notes',
    'settings',
    'files',
    'gallery',
    'browser',
  ]);
  const filterIds = (list: unknown, def: AppId[]): AppId[] =>
    Array.isArray(list)
      ? list.filter((id): id is AppId => typeof id === 'string' && validAppIds.has(id as AppId))
      : def;

  return {
    settings: {
      ...fallback.settings,
      ...(parsed.settings ?? {}),
      demoPin:
        parsed.settings?.demoPin && isValidNewPin(parsed.settings.demoPin)
          ? parsed.settings.demoPin
          : fallback.settings.demoPin,
    },
    quickSettings: {
      ...fallback.quickSettings,
      ...(parsed.quickSettings ?? {}),
      brightness:
        typeof parsed.quickSettings?.brightness === 'number'
          ? Math.min(100, Math.max(30, parsed.quickSettings.brightness))
          : fallback.quickSettings.brightness,
    },
    homeLayout: {
      page1Apps: filterIds(parsed.homeLayout?.page1Apps, fallback.homeLayout.page1Apps),
      page2Apps: filterIds(parsed.homeLayout?.page2Apps, fallback.homeLayout.page2Apps),
      dockApps:
        filterIds(parsed.homeLayout?.dockApps, fallback.homeLayout.dockApps).length > 0
          ? filterIds(parsed.homeLayout?.dockApps, fallback.homeLayout.dockApps)
          : fallback.homeLayout.dockApps,
      folders: Array.isArray(parsed.homeLayout?.folders)
        ? parsed.homeLayout.folders
        : fallback.homeLayout.folders,
      visibleWidgets: Array.isArray(parsed.homeLayout?.visibleWidgets)
        ? parsed.homeLayout.visibleWidgets
        : fallback.homeLayout.visibleWidgets,
    },
    notifications: Array.isArray(parsed.notifications)
      ? parsed.notifications
      : fallback.notifications,
    notes: Array.isArray(parsed.notes) ? parsed.notes : fallback.notes,
    calendarEvents: Array.isArray(parsed.calendarEvents)
      ? parsed.calendarEvents
      : fallback.calendarEvents,
    alarms: Array.isArray(parsed.alarms) ? parsed.alarms : fallback.alarms,
    files: Array.isArray(parsed.files) ? parsed.files : fallback.files,
    gallery: Array.isArray(parsed.gallery) ? parsed.gallery : fallback.gallery,
    bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : fallback.bookmarks,
    calcHistory: Array.isArray(parsed.calcHistory) ? parsed.calcHistory : fallback.calcHistory,
  };
}

export function formatClockDisplay(date: Date, use24h: boolean): { time: string; period: string } {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  if (use24h) {
    return { time: `${String(hours).padStart(2, '0')}:${minutes}`, period: '' };
  }
  const period = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 || 12;
  return { time: `${h12}:${minutes}`, period };
}
