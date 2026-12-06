export type AppId =
  | 'calculator'
  | 'clock'
  | 'calendar'
  | 'notes'
  | 'settings'
  | 'files'
  | 'gallery'
  | 'browser';

export type AppCategory = 'Productivity' | 'Utilities' | 'Media' | 'System';

export interface AppDefinition {
  id: AppId;
  name: string;
  shortName: string;
  category: AppCategory;
  description: string;
  iconBg: string;
  iconFg: string;
  keywords: string[];
}

export type IconShape = 'squircle' | 'circle' | 'rounded';
export type IconStyle = 'default' | 'tinted' | 'monochrome';
export type AccentColorId = 'cobalt' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'graphite';
export type LayoutMode = 'auto' | 'compact';

export interface AccentColorToken {
  id: AccentColorId;
  name: string;
  hex: string;
  hoverHex: string;
  softRgba: string;
  ringRgba: string;
}

export interface WallpaperOption {
  id: string;
  name: string;
  kind: 'image' | 'gradient';
  src?: string;
  gradient?: string;
  tone: 'dark' | 'light';
  subtitle: string;
}

export interface HomeFolder {
  id: string;
  name: string;
  page: number;
  apps: AppId[];
}

export type HomeWidgetId = 'clock' | 'notes' | 'calendar' | 'storage';

export interface HomeLayoutConfig {
  page1Apps: AppId[];
  page2Apps: AppId[];
  dockApps: AppId[];
  folders: HomeFolder[];
  visibleWidgets: HomeWidgetId[];
}

export interface OSNotification {
  id: string;
  appId: AppId;
  appName: string;
  title: string;
  summary: string;
  details: string;
  timestamp: string;
  expanded?: boolean;
  read?: boolean;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  folder: string;
  pinned: boolean;
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  title: string;
  location: string;
  notes: string;
  category: 'Work' | 'Personal' | 'Focus';
}

export interface AlarmItem {
  id: string;
  time: string; // HH:mm
  label: string;
  enabled: boolean;
  days: string[];
}

export interface FileEntry {
  id: string;
  parentId: string | null;
  name: string;
  type: 'folder' | 'text' | 'image';
  sizeBytes: number;
  updatedAt: string;
  content?: string;
  imageSrc?: string;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  album: 'Editorial' | 'Wallpapers';
  src: string;
  dateTaken: string;
  dimensions: string;
  camera: string;
  location: string;
  favorite: boolean;
}

export interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  category: 'Workspace' | 'Reference' | 'Tools';
  description: string;
}

export interface QuickSettingsState {
  brightness: number; // 30 to 100
  wifi: boolean;
  bluetooth: boolean;
  airplaneMode: boolean;
}

export interface OSSettings {
  theme: 'light' | 'dark';
  accent: AccentColorId;
  wallpaperId: string;
  iconShape: IconShape;
  iconStyle: IconStyle;
  showIconLabels: boolean;
  clock24h: boolean;
  reducedMotion: boolean;
  layoutMode: LayoutMode;
  pinEnabled: boolean;
  demoPin: string;
}

export interface CalcHistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: string;
}

export interface NOVAState {
  settings: OSSettings;
  quickSettings: QuickSettingsState;
  homeLayout: HomeLayoutConfig;
  notifications: OSNotification[];
  notes: NoteItem[];
  calendarEvents: CalendarEvent[];
  alarms: AlarmItem[];
  files: FileEntry[];
  gallery: GalleryPhoto[];
  bookmarks: BookmarkItem[];
  calcHistory: CalcHistoryItem[];
}
