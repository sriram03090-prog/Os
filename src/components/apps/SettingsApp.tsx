import React, { useState } from 'react';
import {
  Bell,
  Check,
  Download,
  Info,
  Lock,
  Monitor,
  Palette,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { useOS } from '../../context/OSContext';
import { ACCENT_COLORS, WALLPAPERS } from '../../data/osCatalog';
import { isValidNewPin } from '../../utils/osLogic';
import type { IconShape, IconStyle } from '../../types/os';
import { AppIconGlyph } from '../os/AppIcon';
import { PWAInstallCard } from '../os/PWAInstallControl';
import { AppShell } from './AppShell';

type SettingsSection =
  | 'personalization'
  | 'display'
  | 'security'
  | 'notifications'
  | 'pwa'
  | 'about';

export const SettingsApp: React.FC = () => {
  const {
    state,
    swReady,
    updateSettings,
    updateQuickSettings,
    pushNotification,
    clearAllNotifications,
    resetAllLocalData,
  } = useOS();

  const [section, setSection] = useState<SettingsSection>('personalization');
  const [pinDraft, setPinDraft] = useState(state.settings.demoPin);
  const [pinMessage, setPinMessage] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const { settings, quickSettings } = state;

  const navItems: {
    id: SettingsSection;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'personalization', label: 'Personalization', Icon: Palette },
    { id: 'display', label: 'Display & Layout', Icon: Monitor },
    { id: 'security', label: 'Lock Screen & PIN', Icon: Lock },
    { id: 'notifications', label: 'Notifications', Icon: Bell },
    { id: 'pwa', label: 'PWA & Offline', Icon: Download },
    { id: 'about', label: 'About NOVA OS', Icon: Info },
  ];

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidNewPin(pinDraft)) {
      setPinMessage('PIN must be exactly 4 digits (0-9).');
      return;
    }
    updateSettings({ demoPin: pinDraft });
    setPinMessage(`Demo PIN updated to ${pinDraft}.`);
  };

  return (
    <AppShell title="Settings" subtitle="Personalization, display, security, and PWA">
      <div className="flex-1 min-h-0 max-w-6xl w-full mx-auto grid grid-cols-1 md:grid-cols-12 overflow-hidden">
        {/* Settings Navigation */}
        <nav
          aria-label="Settings sections"
          className="md:col-span-4 lg:col-span-3 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto nova-scroll shrink-0"
        >
          {navItems.map(({ id, label, Icon }) => {
            const active = section === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSection(id)}
                aria-current={active ? 'page' : undefined}
                className={`min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 text-left ${
                  active
                    ? 'bg-[var(--nova-accent-soft)] text-[var(--nova-accent)] font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Settings Content */}
        <div className="md:col-span-8 lg:col-span-9 overflow-y-auto nova-scroll p-5 sm:p-8 space-y-8">
          {/* PERSONALIZATION */}
          {section === 'personalization' && (
            <div className="space-y-8 max-w-3xl">
              <div>
                <h2 className="font-display text-lg font-semibold">Theme Mode</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Switch between crisp daylight surfaces and dark slate contrast.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3 max-w-sm">
                  {(['light', 'dark'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => updateSettings({ theme: mode })}
                      aria-pressed={settings.theme === mode}
                      className={`min-h-[48px] px-4 rounded-2xl border text-sm font-semibold capitalize transition-all ${
                        settings.theme === mode
                          ? 'border-[var(--nova-accent)] bg-[var(--nova-accent-soft)] text-[var(--nova-accent)]'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {mode} Mode
                    </button>
                  ))}
                </div>
              </div>

              {/* Accent Colors */}
              <div>
                <h2 className="font-display text-lg font-semibold">Accent Color</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Applied to primary controls, active toggles, and tinted icons.
                </p>
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {ACCENT_COLORS.map((accent) => {
                    const selected = settings.accent === accent.id;
                    return (
                      <button
                        key={accent.id}
                        type="button"
                        onClick={() => updateSettings({ accent: accent.id })}
                        aria-pressed={selected}
                        className={`min-h-[48px] px-3.5 rounded-2xl border flex items-center gap-3 transition-all ${
                          selected
                            ? 'border-[var(--nova-accent)] bg-[var(--nova-accent-soft)]'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span
                          className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                          style={{ backgroundColor: accent.hex }}
                        >
                          {selected && <Check className="w-3.5 h-3.5 text-white" />}
                        </span>
                        <span className="text-sm font-medium">{accent.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Wallpapers */}
              <div>
                <h2 className="font-display text-lg font-semibold">Wallpaper</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Choose a curated wallpaper or set any photo from Gallery.
                </p>
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {WALLPAPERS.map((wp) => {
                    const active = settings.wallpaperId === wp.id;
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() => updateSettings({ wallpaperId: wp.id })}
                        aria-pressed={active}
                        className={`group text-left rounded-2xl overflow-hidden border transition-all ${
                          active
                            ? 'border-[var(--nova-accent)] ring-2 ring-[var(--nova-accent)]'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                        }`}
                      >
                        <div
                          className="h-24 w-full relative overflow-hidden"
                          style={wp.kind === 'gradient' ? { background: wp.gradient } : undefined}
                        >
                          {wp.kind === 'image' && wp.src && (
                            <img
                              src={wp.src}
                              alt={wp.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          )}
                          {active && (
                            <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[var(--nova-accent)] text-white flex items-center justify-center shadow">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                        <div className="p-2.5 bg-white dark:bg-slate-900">
                          <div className="text-xs font-semibold truncate">{wp.name}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {wp.subtitle}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Icon Customization */}
              <div className="space-y-4">
                <h2 className="font-display text-lg font-semibold">Icon Customization</h2>

                {/* Live Preview Row */}
                <div className="p-4 rounded-2xl bg-slate-900 text-white flex items-center justify-around gap-3">
                  {(['notes', 'calendar', 'calculator', 'files', 'settings'] as const).map((id) => (
                    <AppIconGlyph
                      key={id}
                      appId={id}
                      shape={settings.iconShape}
                      styleMode={settings.iconStyle}
                      size="sm"
                    />
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                      Icon Shape
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(['squircle', 'circle', 'rounded'] as IconShape[]).map((shape) => (
                        <button
                          key={shape}
                          type="button"
                          onClick={() => updateSettings({ iconShape: shape })}
                          aria-pressed={settings.iconShape === shape}
                          className={`min-h-[42px] rounded-xl text-xs font-medium capitalize border transition-colors ${
                            settings.iconShape === shape
                              ? 'border-[var(--nova-accent)] bg-[var(--nova-accent-soft)] text-[var(--nova-accent)]'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                          }`}
                        >
                          {shape}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                      Icon Style
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(['default', 'tinted', 'monochrome'] as IconStyle[]).map((styleMode) => (
                        <button
                          key={styleMode}
                          type="button"
                          onClick={() => updateSettings({ iconStyle: styleMode })}
                          aria-pressed={settings.iconStyle === styleMode}
                          className={`min-h-[42px] rounded-xl text-xs font-medium capitalize border transition-colors ${
                            settings.iconStyle === styleMode
                              ? 'border-[var(--nova-accent)] bg-[var(--nova-accent-soft)] text-[var(--nova-accent)]'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                          }`}
                        >
                          {styleMode}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="text-sm font-medium">Show App Labels on Home Screen</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Hide labels for a minimal icon-only layout.
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.showIconLabels}
                    aria-label="Show App Labels on Home Screen"
                    onClick={() => updateSettings({ showIconLabels: !settings.showIconLabels })}
                    className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center ${
                      settings.showIconLabels
                        ? 'bg-[var(--nova-accent)] justify-end'
                        : 'bg-slate-300 dark:bg-slate-700 justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* DISPLAY & LAYOUT */}
          {section === 'display' && (
            <div className="space-y-6 max-w-2xl">
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="settings-brightness" className="text-sm font-semibold flex items-center gap-2">
                    <Sun className="w-4 h-4 text-amber-500" aria-hidden="true" />
                    <span>Brightness Preview</span>
                  </label>
                  <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                    {quickSettings.brightness}%
                  </span>
                </div>
                <input
                  id="settings-brightness"
                  type="range"
                  min={30}
                  max={100}
                  value={quickSettings.brightness}
                  onChange={(e) => updateQuickSettings({ brightness: Number(e.target.value) })}
                  className="w-full h-2.5 rounded-lg accent-[var(--nova-accent)] cursor-pointer"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Visual brightness prototype applied inside the NOVA OS interface only.
                </p>
              </div>

              <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-sm font-medium">24-Hour Clock</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Applies to Lock Screen, Status Bar, and Clock app.
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.clock24h}
                  aria-label="24-Hour Clock"
                  onClick={() => updateSettings({ clock24h: !settings.clock24h })}
                  className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center ${
                    settings.clock24h
                      ? 'bg-[var(--nova-accent)] justify-end'
                      : 'bg-slate-300 dark:bg-slate-700 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow" />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-sm font-medium">Reduce Motion</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Minimize screen transition animations across the workspace.
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.reducedMotion}
                  aria-label="Reduce Motion"
                  onClick={() => updateSettings({ reducedMotion: !settings.reducedMotion })}
                  className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center ${
                    settings.reducedMotion
                      ? 'bg-[var(--nova-accent)] justify-end'
                      : 'bg-slate-300 dark:bg-slate-700 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow" />
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <div>
                  <div className="text-sm font-medium">Screen Layout Mode</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Auto adapts edge-to-edge across phones, tablets, and desktops; Compact previews a handheld width on large displays.
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'auto', label: 'Adaptive Full-Screen' },
                      { id: 'compact', label: 'Compact Phone Preview' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => updateSettings({ layoutMode: item.id })}
                      aria-pressed={settings.layoutMode === item.id}
                      className={`min-h-[42px] px-3 rounded-xl border text-xs font-semibold transition-colors ${
                        settings.layoutMode === item.id
                          ? 'border-[var(--nova-accent)] bg-[var(--nova-accent-soft)] text-[var(--nova-accent)]'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SECURITY & PIN */}
          {section === 'security' && (
            <div className="space-y-6 max-w-xl">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-sm font-medium">Require Demo PIN on Lock Screen</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    When disabled, tapping Unlock opens the Home Screen directly.
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.pinEnabled}
                  aria-label="Require Demo PIN on Lock Screen"
                  onClick={() => updateSettings({ pinEnabled: !settings.pinEnabled })}
                  className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center ${
                    settings.pinEnabled
                      ? 'bg-[var(--nova-accent)] justify-end'
                      : 'bg-slate-300 dark:bg-slate-700 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow" />
                </button>
              </div>

              <form
                onSubmit={handleSavePin}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
              >
                <div>
                  <h3 className="font-display text-sm font-semibold">Change 4-Digit Demo PIN</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Current local demo PIN: <span className="font-mono-num font-semibold">{settings.demoPin}</span>
                  </p>
                </div>
                <div>
                  <label htmlFor="new-demo-pin" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    New 4-digit PIN
                  </label>
                  <input
                    id="new-demo-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={pinDraft}
                    onChange={(e) => {
                      setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4));
                      setPinMessage('');
                    }}
                    className="w-40 h-11 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-num text-base tracking-[0.35em]"
                  />
                </div>
                {pinMessage && (
                  <p role="status" className="text-xs font-medium text-[var(--nova-accent)]">
                    {pinMessage}
                  </p>
                )}
                <button
                  type="submit"
                  className="min-h-[42px] px-4 rounded-xl bg-[var(--nova-accent)] hover:bg-[var(--nova-accent-hover)] text-white text-xs font-semibold transition-colors"
                >
                  Update Demo PIN
                </button>
              </form>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {section === 'notifications' && (
            <div className="space-y-4 max-w-xl">
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <h2 className="font-display text-base font-semibold">Notification Centre</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Active notifications: <span className="font-mono-num font-semibold">{state.notifications.length}</span>
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      pushNotification({
                        appId: 'settings',
                        appName: 'NOVA OS',
                        title: 'Sample Workspace Notification',
                        summary: 'Delivered locally to your Notification Centre.',
                        details:
                          'Pull down from the top Status Bar anytime to expand, interact with, or clear workspace notifications.',
                      })
                    }
                    className="min-h-[42px] px-4 rounded-xl bg-[var(--nova-accent)] hover:bg-[var(--nova-accent-hover)] text-white text-xs font-semibold transition-colors"
                  >
                    Send Test Notification
                  </button>
                  <button
                    type="button"
                    onClick={clearAllNotifications}
                    className="min-h-[42px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium transition-colors"
                  >
                    Clear All Notifications
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PWA & OFFLINE */}
          {section === 'pwa' && (
            <div className="space-y-6 max-w-2xl">
              <PWAInstallCard />

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <h3 className="font-display text-sm font-semibold">Offline Support &amp; Local Storage</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Service worker registration: <strong className="font-semibold">{swReady ? 'Active & Cached' : 'Available on supported browsers'}</strong>. All notes, calendar schedules, alarms, files, favorites, and appearance preferences are persisted locally in browser storage with no account required.
                </p>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="min-h-[42px] px-4 rounded-xl border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reset NOVA OS Local Data</span>
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                        Restore factory defaults?
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          resetAllLocalData();
                          setConfirmReset(false);
                        }}
                        className="min-h-[38px] px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                      >
                        Confirm Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="min-h-[38px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ABOUT NOVA OS */}
          {section === 'about' && (
            <div className="space-y-5 max-w-2xl">
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center gap-4">
                  <img
                    src="/icon.svg"
                    alt="NOVA OS 1.0 emblem"
                    className="w-14 h-14 rounded-2xl shadow"
                  />
                  <div>
                    <h2 className="font-display text-xl font-semibold">NOVA OS 1.0</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      First Release · Multi-Device Android-Compatible PWA Prototype
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Architecture</dt>
                    <dd className="font-medium mt-0.5">HTML5 · CSS3 · TypeScript · Offline PWA</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Storage Model</dt>
                    <dd className="font-medium mt-0.5">100% Local Browser Storage (No Login)</dd>
                  </div>
                </dl>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-200 dark:border-slate-800">
                  NOVA OS 1.0 is an independent, browser-based Progressive Web App workspace prototype designed for distraction-free daily utilities. Quick Settings toggles such as Wi-Fi, Bluetooth, Airplane Mode, and Brightness operate strictly as visual workspace prototypes and do not access, modify, or replace native Android system controls.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};
