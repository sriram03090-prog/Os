import React, { useState } from 'react';
import {
  Calculator,
  Calendar,
  Clock,
  FileText,
  FolderOpen,
  Globe,
  Image as ImageIcon,
  Settings,
} from 'lucide-react';
import type { AppId, IconShape, IconStyle } from '../../types/os';
import { WALLPAPERS } from '../../data/osCatalog';

const ICON_COMPONENTS: Record<AppId, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  notes: FileText,
  calendar: Calendar,
  files: FolderOpen,
  calculator: Calculator,
  clock: Clock,
  browser: Globe,
  gallery: ImageIcon,
  settings: Settings,
};

const DEFAULT_APP_PALETTE: Record<AppId, string> = {
  notes: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-amber-950/25',
  calendar: 'bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-rose-950/25',
  files: 'bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-blue-950/25',
  calculator: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-950/25',
  clock: 'bg-gradient-to-br from-slate-700 to-slate-900 text-white shadow-slate-950/35',
  browser: 'bg-gradient-to-br from-indigo-500 to-blue-700 text-white shadow-indigo-950/25',
  gallery: 'bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-teal-950/25',
  settings: 'bg-gradient-to-br from-slate-600 to-slate-800 text-white shadow-slate-950/30',
};

export function getShapeClass(shape: IconShape): string {
  switch (shape) {
    case 'circle':
      return 'rounded-full';
    case 'rounded':
      return 'rounded-xl';
    case 'squircle':
    default:
      return 'rounded-[26%]';
  }
}

interface AppIconProps {
  appId: AppId;
  shape: IconShape;
  styleMode: IconStyle;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export const AppIconGlyph: React.FC<AppIconProps> = ({
  appId,
  shape,
  styleMode,
  size = 'md',
}) => {
  const Icon = ICON_COMPONENTS[appId];
  const shapeClass = getShapeClass(shape);

  const sizeClass =
    size === 'xs'
      ? 'w-5 h-5'
      : size === 'sm'
      ? 'w-11 h-11'
      : size === 'lg'
      ? 'w-14 h-14'
      : 'w-12 h-12 sm:w-14 sm:h-14';

  const glyphSize =
    size === 'xs'
      ? 'w-3 h-3'
      : size === 'sm'
      ? 'w-5 h-5'
      : size === 'lg'
      ? 'w-7 h-7'
      : 'w-6 h-6';

  let surfaceClass = DEFAULT_APP_PALETTE[appId];
  if (styleMode === 'tinted') {
    surfaceClass =
      'bg-[var(--nova-accent)] text-white shadow-slate-950/25 ring-1 ring-white/15';
  } else if (styleMode === 'monochrome') {
    surfaceClass =
      'bg-slate-900/90 dark:bg-slate-100/95 text-white dark:text-slate-950 shadow-slate-950/25 ring-1 ring-white/15 dark:ring-slate-900/15';
  }

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 shadow-md transition-transform duration-150 ${sizeClass} ${shapeClass} ${surfaceClass}`}
      aria-hidden="true"
    >
      <Icon className={glyphSize} strokeWidth={1.9} />
    </span>
  );
};

interface WallpaperLayerProps {
  wallpaperId: string;
  dimmed?: boolean;
  blurred?: boolean;
}

export const WallpaperLayer: React.FC<WallpaperLayerProps> = ({
  wallpaperId,
  dimmed = false,
  blurred = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const isCustomUrl = wallpaperId.startsWith('custom:');
  const customSrc = isCustomUrl ? wallpaperId.slice('custom:'.length) : undefined;
  const preset = WALLPAPERS.find((w) => w.id === wallpaperId) ?? WALLPAPERS[0];

  const imageSrc = customSrc ?? (preset.kind === 'image' ? preset.src : undefined);

  return (
    <div className="absolute inset-0 overflow-hidden select-none pointer-events-none" aria-hidden="true">
      {/* Resilient base gradient fallback */}
      <div
        className="absolute inset-0"
        style={{
          background:
            preset.gradient ??
            'linear-gradient(155deg, #0f172a 0%, #1e293b 52%, #020617 100%)',
        }}
      />

      {imageSrc && !imgFailed && (
        <img
          src={imageSrc}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-transform duration-300 ${
            blurred ? 'scale-105 blur-xl' : 'scale-100'
          }`}
        />
      )}

      {/* Measured legibility scrim so white/light typography and icons always meet WCAG AA */}
      <div
        className={`absolute inset-0 transition-opacity duration-200 ${
          dimmed
            ? 'bg-slate-950/60'
            : preset.tone === 'light' && !isCustomUrl
            ? 'bg-gradient-to-b from-slate-950/45 via-slate-950/20 to-slate-950/55'
            : 'bg-gradient-to-b from-slate-950/40 via-slate-950/15 to-slate-950/55'
        }`}
      />
    </div>
  );
};
