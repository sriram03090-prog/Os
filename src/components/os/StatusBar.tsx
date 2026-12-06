import React from 'react';
import {
  Bluetooth,
  Lock,
  Plane,
  SlidersHorizontal,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useOS } from '../../context/OSContext';
import { formatClockDisplay } from '../../utils/osLogic';
import { useOnlineStatus } from '../../hooks/usePWAInstall';

export const StatusBar: React.FC = () => {
  const {
    state,
    now,
    isLocked,
    activeApp,
    shadeOpen,
    setShadeOpen,
    lockDevice,
  } = useOS();
  const isOnline = useOnlineStatus();
  const { time, period } = formatClockDisplay(now, state.settings.clock24h);
  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const isLightAppSurface = Boolean(activeApp) && state.settings.theme === 'light' && !shadeOpen;

  return (
    <header
      className={`relative z-40 h-10 px-4 sm:px-6 flex items-center justify-between gap-4 pt-safe select-none transition-colors duration-150 ${
        isLightAppSurface
          ? 'bg-slate-50/90 text-slate-900 border-b border-slate-200/80'
          : activeApp && !shadeOpen
          ? 'bg-slate-950/90 text-slate-100 border-b border-slate-800/80'
          : 'bg-slate-950/35 backdrop-blur-md text-white'
      }`}
    >
      {/* Left: Time + Workspace Identifier */}
      <div className="flex items-center gap-3 min-w-0">
        <span className="font-mono-num text-xs sm:text-[13px] font-semibold tracking-tight whitespace-nowrap">
          {time}
          {period ? <span className="ml-0.5 text-[10px] opacity-80">{period}</span> : null}
        </span>
        <span className="hidden sm:inline text-xs opacity-60 whitespace-nowrap" aria-hidden="true">
          ·
        </span>
        <span className="hidden sm:inline font-display text-xs font-medium tracking-tight opacity-85 whitespace-nowrap">
          NOVA OS 1.0
        </span>
        {!isOnline && (
          <span className="text-[11px] font-medium text-amber-400 whitespace-nowrap">
            Offline
          </span>
        )}
      </div>

      {/* Right: Interactive Shade Trigger + Lock button */}
      <div className="flex items-center gap-1.5 shrink-0">
        {!isLocked && (
          <button
            type="button"
            onClick={() => setShadeOpen(!shadeOpen)}
            aria-label={
              shadeOpen
                ? 'Toggle Quick Settings Shade (Open)'
                : 'Open Quick Settings and Notifications'
            }
            aria-expanded={shadeOpen}
            className={`min-h-[36px] px-2.5 rounded-lg flex items-center gap-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nova-accent)] whitespace-nowrap ${
              isLightAppSurface
                ? 'hover:bg-slate-200/70 text-slate-800'
                : 'hover:bg-white/15 text-white'
            }`}
          >
            {state.quickSettings.airplaneMode ? (
              <Plane className="w-3.5 h-3.5" aria-hidden="true" />
            ) : state.quickSettings.wifi ? (
              <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
            )}
            {state.quickSettings.bluetooth && !state.quickSettings.airplaneMode && (
              <Bluetooth className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <SlidersHorizontal className="w-3.5 h-3.5 opacity-85" aria-hidden="true" />
            <span className="hidden xs:inline sm:inline">
              {unreadCount > 0 ? `${unreadCount} new` : 'Controls'}
            </span>
          </button>
        )}

        {!isLocked && (
          <button
            type="button"
            onClick={lockDevice}
            aria-label="Lock device"
            title="Lock NOVA OS"
            className={`min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nova-accent)] ${
              isLightAppSurface
                ? 'hover:bg-slate-200/70 text-slate-700'
                : 'hover:bg-white/15 text-white/90'
            }`}
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </header>
  );
};
