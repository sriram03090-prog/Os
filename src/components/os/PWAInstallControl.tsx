import React, { useState } from 'react';
import { CheckCircle2, Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../../hooks/usePWAInstall';

export const PWAInstallCard: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return (
      <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-3">
        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" aria-hidden="true" />
        <div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            Installed in Standalone Mode
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            NOVA OS 1.0 is running as an installed Progressive Web App.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
        <div className="flex items-start gap-3 min-w-0">
          <Smartphone className="w-5 h-5 text-[var(--nova-accent)] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Install NOVA OS 1.0 on Device
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {isInstallable
                ? 'Ready to install directly to your Android or desktop home screen.'
                : isIOS
                ? 'Install via Safari Share menu for full-screen standalone mode.'
                : 'Install from compatible Android Chrome or Edge browsers for full-screen offline use.'}
            </p>
          </div>
        </div>

        {isInstallable ? (
          <button
            type="button"
            onClick={install}
            className="min-h-[44px] px-4 rounded-xl bg-[var(--nova-accent)] hover:bg-[var(--nova-accent-hover)] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Install App</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowGuide((prev) => !prev)}
            className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{isIOS ? 'iOS Install Steps' : 'How to Install'}</span>
          </button>
        )}
      </div>

      {showGuide && (
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2 text-xs text-slate-700 dark:text-slate-300">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-900 dark:text-white">
              {isIOS ? 'Install on iPhone / iPad (Safari)' : 'Install on Android / Desktop'}
            </span>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              aria-label="Close install guide"
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          {isIOS ? (
            <ol className="list-decimal list-inside space-y-1">
              <li>Tap the Share icon in the Safari toolbar.</li>
              <li>Scroll down and select &ldquo;Add to Home Screen&rdquo;.</li>
              <li>Tap &ldquo;Add&rdquo; to launch NOVA OS 1.0 in standalone mode.</li>
            </ol>
          ) : (
            <ol className="list-decimal list-inside space-y-1">
              <li>Open NOVA OS 1.0 directly in Chrome, Edge, or Brave on Android or desktop.</li>
              <li>Tap the browser menu (three dots) and select &ldquo;Install app&rdquo; or &ldquo;Add to Home screen&rdquo;.</li>
              <li>NOVA OS 1.0 caches its shell and offline assets via Service Worker automatically.</li>
            </ol>
          )}
        </div>
      )}
    </div>
  );
};

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-medium shadow-lg flex items-center gap-2 whitespace-nowrap"
    >
      <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
      <span>Offline mode active · All local workspace tools remain available</span>
    </div>
  );
};
