import type {
  AccentColorToken,
  AlarmItem,
  AppDefinition,
  BookmarkItem,
  CalendarEvent,
  FileEntry,
  GalleryPhoto,
  HomeLayoutConfig,
  NoteItem,
  NOVAState,
  OSNotification,
  OSSettings,
  QuickSettingsState,
  WallpaperOption,
} from '../types/os';

export const WALLPAPER_ZENITH = '/src/assets/images/wallpaper_zenith_dusk_1796534104483.jpg';
export const WALLPAPER_DUNE = '/src/assets/images/wallpaper_dune_light_1796534106240.jpg';
export const WALLPAPER_BASALT = '/src/assets/images/wallpaper_basalt_waves_1796534106576.jpg';
export const GALLERY_DESK = '/src/assets/images/gallery_studio_desk_1796534107598.jpg';
export const GALLERY_COAST = '/src/assets/images/gallery_coastal_arch_1796534106416.jpg';
export const GALLERY_BOTANICAL = '/src/assets/images/gallery_botanical_glass_1796534108637.jpg';

export const SYSTEM_APPS: AppDefinition[] = [
  {
    id: 'notes',
    name: 'Notes',
    shortName: 'Notes',
    category: 'Productivity',
    description: 'Markdown-clean workspace notes saved locally on device.',
    iconBg: 'bg-amber-500/15 dark:bg-amber-400/15 border-amber-500/25',
    iconFg: 'text-amber-600 dark:text-amber-300',
    keywords: ['memo', 'write', 'text', 'docs', 'todo'],
  },
  {
    id: 'calendar',
    name: 'Calendar',
    shortName: 'Calendar',
    category: 'Productivity',
    description: 'Monthly schedule, agenda view, and local event organizer.',
    iconBg: 'bg-rose-500/15 dark:bg-rose-400/15 border-rose-500/25',
    iconFg: 'text-rose-600 dark:text-rose-300',
    keywords: ['schedule', 'events', 'agenda', 'dates', 'planner'],
  },
  {
    id: 'files',
    name: 'Files',
    shortName: 'Files',
    category: 'Productivity',
    description: 'Local workspace file explorer, folder tree, and document viewer.',
    iconBg: 'bg-blue-500/15 dark:bg-blue-400/15 border-blue-500/25',
    iconFg: 'text-blue-600 dark:text-blue-300',
    keywords: ['storage', 'folders', 'documents', 'manager'],
  },
  {
    id: 'calculator',
    name: 'Calculator',
    shortName: 'Calculator',
    category: 'Utilities',
    description: 'Precision calculator with live expression preview and history.',
    iconBg: 'bg-emerald-500/15 dark:bg-emerald-400/15 border-emerald-500/25',
    iconFg: 'text-emerald-600 dark:text-emerald-300',
    keywords: ['math', 'numbers', 'compute', 'arithmetic'],
  },
  {
    id: 'clock',
    name: 'Clock',
    shortName: 'Clock',
    category: 'Utilities',
    description: 'World clocks, alarms, lap stopwatch, and countdown timers.',
    iconBg: 'bg-sky-500/15 dark:bg-sky-400/15 border-sky-500/25',
    iconFg: 'text-sky-600 dark:text-sky-300',
    keywords: ['time', 'alarm', 'timer', 'stopwatch', 'world'],
  },
  {
    id: 'browser',
    name: 'Browser',
    shortName: 'Browser',
    category: 'Utilities',
    description: 'Quick-launch web bookmarks, workspace reference, and guide.',
    iconBg: 'bg-indigo-500/15 dark:bg-indigo-400/15 border-indigo-500/25',
    iconFg: 'text-indigo-600 dark:text-indigo-300',
    keywords: ['web', 'internet', 'links', 'bookmarks', 'search'],
  },
  {
    id: 'gallery',
    name: 'Gallery',
    shortName: 'Gallery',
    category: 'Media',
    description: 'Curated photo library with lightbox viewer and wallpaper selector.',
    iconBg: 'bg-teal-500/15 dark:bg-teal-400/15 border-teal-500/25',
    iconFg: 'text-teal-600 dark:text-teal-300',
    keywords: ['photos', 'images', 'pictures', 'albums', 'wallpaper'],
  },
  {
    id: 'settings',
    name: 'Settings',
    shortName: 'Settings',
    category: 'System',
    description: 'Personalization, display, security PIN, PWA install, and storage.',
    iconBg: 'bg-slate-500/15 dark:bg-slate-400/15 border-slate-500/25',
    iconFg: 'text-slate-700 dark:text-slate-200',
    keywords: ['preferences', 'theme', 'wallpaper', 'pwa', 'pin', 'system'],
  },
];

export const ACCENT_COLORS: AccentColorToken[] = [
  {
    id: 'cobalt',
    name: 'Cobalt',
    hex: '#2563eb',
    hoverHex: '#1d4ed8',
    softRgba: 'rgba(37, 99, 235, 0.14)',
    ringRgba: 'rgba(37, 99, 235, 0.45)',
  },
  {
    id: 'emerald',
    name: 'Emerald',
    hex: '#059669',
    hoverHex: '#047857',
    softRgba: 'rgba(5, 150, 105, 0.14)',
    ringRgba: 'rgba(5, 150, 105, 0.45)',
  },
  {
    id: 'amber',
    name: 'Ochre',
    hex: '#d97706',
    hoverHex: '#b45309',
    softRgba: 'rgba(217, 119, 6, 0.14)',
    ringRgba: 'rgba(217, 119, 6, 0.45)',
  },
  {
    id: 'rose',
    name: 'Crimson',
    hex: '#e11d48',
    hoverHex: '#be123c',
    softRgba: 'rgba(225, 29, 72, 0.14)',
    ringRgba: 'rgba(225, 29, 72, 0.45)',
  },
  {
    id: 'indigo',
    name: 'Indigo',
    hex: '#4f46e5',
    hoverHex: '#4338ca',
    softRgba: 'rgba(79, 70, 229, 0.14)',
    ringRgba: 'rgba(79, 70, 229, 0.45)',
  },
  {
    id: 'graphite',
    name: 'Graphite',
    hex: '#475569',
    hoverHex: '#334155',
    softRgba: 'rgba(71, 85, 105, 0.16)',
    ringRgba: 'rgba(71, 85, 105, 0.45)',
  },
];

export const WALLPAPERS: WallpaperOption[] = [
  {
    id: 'zenith-dusk',
    name: 'Zenith Dusk',
    kind: 'image',
    src: WALLPAPER_ZENITH,
    tone: 'dark',
    subtitle: 'Alpine twilight reflection',
  },
  {
    id: 'basalt-waves',
    name: 'Basalt Folds',
    kind: 'image',
    src: WALLPAPER_BASALT,
    tone: 'dark',
    subtitle: 'Brushed obsidian contours',
  },
  {
    id: 'dune-light',
    name: 'Alabaster Dune',
    kind: 'image',
    src: WALLPAPER_DUNE,
    tone: 'light',
    subtitle: 'Sculpted morning sand',
  },
  {
    id: 'nordic-slate',
    name: 'Nordic Slate',
    kind: 'gradient',
    gradient:
      'radial-gradient(circle at 20% 20%, #334155 0%, #0f172a 55%, #020617 100%)',
    tone: 'dark',
    subtitle: 'Minimal architectural matte',
  },
  {
    id: 'mist-paper',
    name: 'Porcelain Mist',
    kind: 'gradient',
    gradient:
      'linear-gradient(145deg, #f8fafc 0%, #e2e8f0 48%, #cbd5e1 100%)',
    tone: 'light',
    subtitle: 'Soft daylight surface',
  },
  {
    id: 'fjord-horizon',
    name: 'Fjord Horizon',
    kind: 'gradient',
    gradient:
      'linear-gradient(160deg, #0f172a 0%, #1e3a5f 45%, #334155 100%)',
    tone: 'dark',
    subtitle: 'Deep coastal slate gradient',
  },
];

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createInitialState(referenceDate: Date = new Date()): NOVAState {
  const todayKey = formatDateKey(referenceDate);
  const tomorrow = new Date(referenceDate);
  tomorrow.setDate(referenceDate.getDate() + 1);
  const tomorrowKey = formatDateKey(tomorrow);
  const nextWeek = new Date(referenceDate);
  nextWeek.setDate(referenceDate.getDate() + 3);
  const nextWeekKey = formatDateKey(nextWeek);

  const settings: OSSettings = {
    theme: 'dark',
    accent: 'cobalt',
    wallpaperId: 'zenith-dusk',
    iconShape: 'squircle',
    iconStyle: 'default',
    showIconLabels: true,
    clock24h: false,
    reducedMotion: false,
    layoutMode: 'auto',
    pinEnabled: true,
    demoPin: '1234',
  };

  const quickSettings: QuickSettingsState = {
    brightness: 100,
    wifi: true,
    bluetooth: true,
    airplaneMode: false,
  };

  const homeLayout: HomeLayoutConfig = {
    page1Apps: ['notes', 'calendar', 'calculator', 'clock'],
    page2Apps: ['gallery', 'files', 'browser', 'settings'],
    dockApps: ['browser', 'notes', 'files', 'settings'],
    folders: [
      {
        id: 'folder-workspace',
        name: 'Workspace',
        page: 0,
        apps: ['notes', 'calendar', 'files'],
      },
      {
        id: 'folder-utilities',
        name: 'Utilities',
        page: 1,
        apps: ['calculator', 'clock', 'browser'],
      },
    ],
    visibleWidgets: ['clock', 'notes', 'calendar', 'storage'],
  };

  const notifications: OSNotification[] = [
    {
      id: 'notif-welcome',
      appId: 'settings',
      appName: 'NOVA OS',
      title: 'NOVA OS 1.0 Ready Offline',
      summary: 'All system tools and local storage are initialized.',
      details:
        'NOVA OS 1.0 runs as a standalone-ready Progressive Web App. Your notes, calendar events, files, alarms, and personalization settings are saved locally in your browser without requiring an account.',
      timestamp: 'Just now',
      expanded: false,
      read: false,
    },
    {
      id: 'notif-calendar',
      appId: 'calendar',
      appName: 'Calendar',
      title: 'Workspace Design Review',
      summary: 'Scheduled today at 14:00 · Studio Room B',
      details:
        'Review typography hierarchy, touch target ergonomics across compact and tablet displays, and finalize NOVA OS 1.0 offline manifest assets.',
      timestamp: '25m ago',
      expanded: false,
      read: false,
    },
    {
      id: 'notif-notes',
      appId: 'notes',
      appName: 'Notes',
      title: 'Pinned Note Synced Locally',
      summary: 'Release 1.0 Checklist updated in local workspace.',
      details:
        'Open Notes anytime from the home widget or dock to edit checklists, draft meeting outlines, and keep quick reference snippets offline.',
      timestamp: '1h ago',
      expanded: false,
      read: true,
    },
  ];

  const notes: NoteItem[] = [
    {
      id: 'note-1',
      title: 'NOVA OS 1.0 Workspace Checklist',
      content:
        'Focus priorities for this week:\n\n• Finalize quarterly roadmap draft in Documents\n• Confirm offline PWA install on Android Chrome\n• Organize studio reference photos in Gallery\n• Review daily focus blocks on Calendar',
      folder: 'Workspace',
      pinned: true,
      updatedAt: 'Today, 09:40',
    },
    {
      id: 'note-2',
      title: 'Meeting Notes — Architecture Sync',
      content:
        'Key takeaways:\n1. Keep interactions under 200ms with clean spring curves.\n2. Prioritize single-hand thumb reach on compact screens.\n3. Store all preferences locally so nothing blocks offline productivity.',
      folder: 'Meetings',
      pinned: false,
      updatedAt: 'Yesterday',
    },
    {
      id: 'note-3',
      title: 'Reading & Reference Queue',
      content:
        '• Dieter Rams: Ten Principles for Good Design\n• Swiss Grid Systems in Graphic Design\n• Progressive Web App Offline Architecture Guide',
      folder: 'Personal',
      pinned: false,
      updatedAt: '3 days ago',
    },
  ];

  const calendarEvents: CalendarEvent[] = [
    {
      id: 'evt-1',
      date: todayKey,
      time: '10:30',
      title: 'Deep Focus — Product Architecture',
      location: 'Desk Workspace',
      notes: 'Uninterrupted block for writing technical specs.',
      category: 'Focus',
    },
    {
      id: 'evt-2',
      date: todayKey,
      time: '14:00',
      title: 'Workspace Design Review',
      location: 'Studio Room B',
      notes: 'Walk through NOVA OS 1.0 ergonomics and icon themes.',
      category: 'Work',
    },
    {
      id: 'evt-3',
      date: tomorrowKey,
      time: '09:15',
      title: 'Weekly Sprint Planning',
      location: 'Main Studio',
      notes: 'Align deliverables and milestone dates.',
      category: 'Work',
    },
    {
      id: 'evt-4',
      date: nextWeekKey,
      time: '17:30',
      title: 'Evening Walk & Photography',
      location: 'Coastal Trail',
      notes: 'Golden hour architectural frames.',
      category: 'Personal',
    },
  ];

  const alarms: AlarmItem[] = [
    {
      id: 'alarm-1',
      time: '07:00',
      label: 'Morning Focus',
      enabled: true,
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    },
    {
      id: 'alarm-2',
      time: '13:00',
      label: 'Midday Standup',
      enabled: false,
      days: ['Mon', 'Wed', 'Fri'],
    },
  ];

  const files: FileEntry[] = [
    {
      id: 'dir-workspace',
      parentId: null,
      name: 'Workspace',
      type: 'folder',
      sizeBytes: 0,
      updatedAt: 'Today',
    },
    {
      id: 'dir-documents',
      parentId: null,
      name: 'Documents',
      type: 'folder',
      sizeBytes: 0,
      updatedAt: 'Today',
    },
    {
      id: 'dir-pictures',
      parentId: null,
      name: 'Pictures',
      type: 'folder',
      sizeBytes: 0,
      updatedAt: 'Yesterday',
    },
    {
      id: 'dir-downloads',
      parentId: null,
      name: 'Downloads',
      type: 'folder',
      sizeBytes: 0,
      updatedAt: '2 days ago',
    },
    {
      id: 'file-readme',
      parentId: 'dir-workspace',
      name: 'NOVA-OS-Overview.txt',
      type: 'text',
      sizeBytes: 1420,
      updatedAt: 'Today, 09:15',
      content:
        'NOVA OS 1.0 — Clean Mobile Workspace Prototype\n\nThis virtual file system stores your demo folders and notes locally in browser storage. Create new folders or text files, preview images, and organize your workspace offline.',
    },
    {
      id: 'file-brief',
      parentId: 'dir-workspace',
      name: 'Q4-Design-Brief.txt',
      type: 'text',
      sizeBytes: 2840,
      updatedAt: 'Yesterday',
      content:
        'Design System Principles:\n- Clarity over ornament\n- Tabular precision for time, numbers, and schedules\n- Instant local persistence with zero sign-in friction',
    },
    {
      id: 'file-roadmap',
      parentId: 'dir-documents',
      name: 'Workspace-Roadmap.txt',
      type: 'text',
      sizeBytes: 3190,
      updatedAt: 'Today, 08:30',
      content:
        'Milestone 1.0:\n- Adaptive multi-device shell (Phone, Tablet, Desktop)\n- 8 built-in offline productivity & utility apps\n- Full light/dark theming, accent tokens, and PWA installation',
    },
    {
      id: 'file-img-1',
      parentId: 'dir-pictures',
      name: 'Studio-Desk-Morning.jpg',
      type: 'image',
      sizeBytes: 1840200,
      updatedAt: 'Yesterday',
      imageSrc: GALLERY_DESK,
    },
    {
      id: 'file-img-2',
      parentId: 'dir-pictures',
      name: 'Coastal-Pavilion.jpg',
      type: 'image',
      sizeBytes: 2150400,
      updatedAt: '2 days ago',
      imageSrc: GALLERY_COAST,
    },
    {
      id: 'file-img-3',
      parentId: 'dir-pictures',
      name: 'Conservatory-Light.jpg',
      type: 'image',
      sizeBytes: 1960800,
      updatedAt: '3 days ago',
      imageSrc: GALLERY_BOTANICAL,
    },
    {
      id: 'file-manifest-note',
      parentId: 'dir-downloads',
      name: 'PWA-Install-Notes.txt',
      type: 'text',
      sizeBytes: 980,
      updatedAt: '4 days ago',
      content:
        'Installing NOVA OS 1.0:\nOn compatible Android Chromium browsers, open Settings > PWA & Offline and tap Install NOVA OS, or use the browser menu > Add to Home screen.',
    },
  ];

  const gallery: GalleryPhoto[] = [
    {
      id: 'photo-1',
      title: 'Studio Morning Light',
      album: 'Editorial',
      src: GALLERY_DESK,
      dateTaken: 'Nov 24, 2026',
      dimensions: '2048 × 1536',
      camera: '35mm · f/2.0 · ISO 200',
      location: 'Copenhagen Studio',
      favorite: true,
    },
    {
      id: 'photo-2',
      title: 'Northern Coastal Pavilion',
      album: 'Editorial',
      src: GALLERY_COAST,
      dateTaken: 'Nov 18, 2026',
      dimensions: '2048 × 1536',
      camera: '28mm · f/4.0 · ISO 100',
      location: 'Lofoten Coast',
      favorite: true,
    },
    {
      id: 'photo-3',
      title: 'Glass Conservatory',
      album: 'Editorial',
      src: GALLERY_BOTANICAL,
      dateTaken: 'Nov 10, 2026',
      dimensions: '2048 × 1536',
      camera: '35mm · f/2.8 · ISO 160',
      location: 'Botanical Annex',
      favorite: false,
    },
    {
      id: 'photo-4',
      title: 'Zenith Dusk Horizon',
      album: 'Wallpapers',
      src: WALLPAPER_ZENITH,
      dateTaken: 'NOVA Collection 1.0',
      dimensions: '2560 × 1440',
      camera: '50mm · f/5.6 · ISO 100',
      location: 'Alpine Ridge',
      favorite: true,
    },
    {
      id: 'photo-5',
      title: 'Alabaster Dunes',
      album: 'Wallpapers',
      src: WALLPAPER_DUNE,
      dateTaken: 'NOVA Collection 1.0',
      dimensions: '2560 × 1440',
      camera: '85mm · f/8.0 · ISO 100',
      location: 'White Sands',
      favorite: false,
    },
    {
      id: 'photo-6',
      title: 'Basalt Silk Contours',
      album: 'Wallpapers',
      src: WALLPAPER_BASALT,
      dateTaken: 'NOVA Collection 1.0',
      dimensions: '2560 × 1440',
      camera: 'Studio Macro',
      location: 'NOVA Design Lab',
      favorite: false,
    },
  ];

  const bookmarks: BookmarkItem[] = [
    {
      id: 'bm-mdn',
      title: 'MDN Web Docs',
      url: 'https://developer.mozilla.org',
      category: 'Reference',
      description: 'Open web standards, HTML5, CSS, and PWA specifications.',
    },
    {
      id: 'bm-webdev',
      title: 'web.dev — Progressive Web Apps',
      url: 'https://web.dev/explore/progressive-web-apps',
      category: 'Reference',
      description: 'Modern installable web application patterns and offline guides.',
    },
    {
      id: 'bm-wiki',
      title: 'Wikipedia',
      url: 'https://www.wikipedia.org',
      category: 'Reference',
      description: 'Free collaborative encyclopedia across every discipline.',
    },
    {
      id: 'bm-github',
      title: 'GitHub',
      url: 'https://github.com',
      category: 'Workspace',
      description: 'Code hosting, issue tracking, and open-source collaboration.',
    },
    {
      id: 'bm-excalidraw',
      title: 'Excalidraw',
      url: 'https://excalidraw.com',
      category: 'Tools',
      description: 'Fast hand-drawn diagrams and architectural sketches in browser.',
    },
    {
      id: 'bm-time',
      title: 'Time.is',
      url: 'https://time.is',
      category: 'Tools',
      description: 'Exact atomic clock synchronization and global time zones.',
    },
  ];

  return {
    settings,
    quickSettings,
    homeLayout,
    notifications,
    notes,
    calendarEvents,
    alarms,
    files,
    gallery,
    bookmarks,
    calcHistory: [],
  };
}
