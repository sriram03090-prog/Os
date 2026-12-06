import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  BellOff,
  Bluetooth,
  ChevronDown,
  ChevronUp,
  Lock,
  Moon,
  Plane,
  Settings,
  Sun,
  Trash2,
  Wifi,
  X,
} from 'lucide-react';
import { useOS } from '../../context/OSContext';

export const QuickSettingsShade: React.FC = () => {
  const {
    state,
    setShadeOpen,
    updateSettings,
    updateQuickSettings,
    toggleNotification,
    dismissNotification,
    clearAllNotifications,
    openApp,
    lockDevice,
  } = useOS();

  const [notifSectionExpanded, setNotifSectionExpanded] = useState(true);
  const { quickSettings, settings, notifications } = state;

  const isDark = settings.theme === 'dark';

  return (
    <motion.div
      key="nova-shade"
      initial={{ opacity: 0, y: -24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      role="dialog"
      aria-modal="true"
      aria-label="Quick Settings and Notification Centre"
      className="fixed inset-x-0 top-10 bottom-0 z-40 bg-slate-950/70 backdrop-blur-2xl overflow-y-auto nova-scroll"
    >
      <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
        {/* Shade Header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Quick Settings &amp; Notifications
            </h2>
            <p className="text-xs text-slate-300">
              Visual prototype controls · Theme &amp; display settings save locally
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openApp('settings')}
              aria-label="Open Settings"
              className="min-h-[44px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Settings</span>
            </button>
            <button
              type="button"
              onClick={lockDevice}
              aria-label="Lock device"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-white inline-flex items-center justify-center transition-colors"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setShadeOpen(false)}
              aria-label="Close Quick Settings"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-white inline-flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 2-Column Adaptive Split: Quick Settings + Notification Centre */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Quick Settings Panel */}
          <section
            aria-label="Quick Settings"
            className="lg:col-span-5 rounded-3xl bg-slate-900/85 border border-white/10 p-5 space-y-5"
          >
            {/* Quick Control Tiles */}
            <div className="grid grid-cols-2 gap-3">
              {/* Dark Mode (Real) */}
              <button
                type="button"
                role="switch"
                aria-checked={isDark}
                onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
                className={`min-h-[76px] p-4 rounded-2xl text-left flex flex-col justify-between transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  isDark
                    ? 'bg-[var(--nova-accent)] text-white shadow-md'
                    : 'bg-white/10 hover:bg-white/15 text-slate-100'
                }`}
              >
                {isDark ? (
                  <Moon className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Sun className="w-5 h-5" aria-hidden="true" />
                )}
                <div>
                  <div className="text-sm font-medium leading-tight">Dark Mode</div>
                  <div className="text-[11px] opacity-80">{isDark ? 'On' : 'Light theme'}</div>
                </div>
              </button>

              {/* Wi-Fi (Visual Prototype) */}
              <button
                type="button"
                role="switch"
                aria-checked={quickSettings.wifi}
                onClick={() => updateQuickSettings({ wifi: !quickSettings.wifi })}
                className={`min-h-[76px] p-4 rounded-2xl text-left flex flex-col justify-between transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  quickSettings.wifi
                    ? 'bg-[var(--nova-accent)] text-white shadow-md'
                    : 'bg-white/10 hover:bg-white/15 text-slate-100'
                }`}
              >
                <Wifi className="w-5 h-5" aria-hidden="true" />
                <div>
                  <div className="text-sm font-medium leading-tight">Wi-Fi</div>
                  <div className="text-[11px] opacity-80">
                    {quickSettings.wifi ? 'On · Prototype' : 'Off · Prototype'}
                  </div>
                </div>
              </button>

              {/* Bluetooth (Visual Prototype) */}
              <button
                type="button"
                role="switch"
                aria-checked={quickSettings.bluetooth}
                onClick={() => updateQuickSettings({ bluetooth: !quickSettings.bluetooth })}
                className={`min-h-[76px] p-4 rounded-2xl text-left flex flex-col justify-between transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  quickSettings.bluetooth
                    ? 'bg-[var(--nova-accent)] text-white shadow-md'
                    : 'bg-white/10 hover:bg-white/15 text-slate-100'
                }`}
              >
                <Bluetooth className="w-5 h-5" aria-hidden="true" />
                <div>
                  <div className="text-sm font-medium leading-tight">Bluetooth</div>
                  <div className="text-[11px] opacity-80">
                    {quickSettings.bluetooth ? 'On · Prototype' : 'Off · Prototype'}
                  </div>
                </div>
              </button>

              {/* Airplane Mode (Visual Prototype) */}
              <button
                type="button"
                role="switch"
                aria-checked={quickSettings.airplaneMode}
                onClick={() =>
                  updateQuickSettings({ airplaneMode: !quickSettings.airplaneMode })
                }
                className={`min-h-[76px] p-4 rounded-2xl text-left flex flex-col justify-between transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  quickSettings.airplaneMode
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'bg-white/10 hover:bg-white/15 text-slate-100'
                }`}
              >
                <Plane className="w-5 h-5" aria-hidden="true" />
                <div>
                  <div className="text-sm font-medium leading-tight">Airplane Mode</div>
                  <div className="text-[11px] opacity-80">
                    {quickSettings.airplaneMode ? 'Active · Prototype' : 'Off · Prototype'}
                  </div>
                </div>
              </button>
            </div>

            {/* Brightness Slider (Visual Prototype) */}
            <div className="pt-2 border-t border-white/10">
              <div className="flex items-center justify-between text-xs text-slate-200 mb-2.5">
                <label htmlFor="nova-brightness-slider" className="font-medium flex items-center gap-2">
                  <Sun className="w-4 h-4 text-amber-300" aria-hidden="true" />
                  <span>Brightness Preview</span>
                </label>
                <span className="font-mono-num text-slate-300">{quickSettings.brightness}%</span>
              </div>
              <input
                id="nova-brightness-slider"
                type="range"
                min={30}
                max={100}
                value={quickSettings.brightness}
                onChange={(e) =>
                  updateQuickSettings({ brightness: Number(e.target.value) })
                }
                className="w-full h-2.5 rounded-lg appearance-none bg-white/15 accent-[var(--nova-accent)] cursor-pointer"
              />
              <p className="mt-2 text-[11px] text-slate-400">
                Adjusts visual brightness inside NOVA OS without accessing device hardware.
              </p>
            </div>
          </section>

          {/* Notification Centre Panel */}
          <section
            aria-label="Notification Centre"
            className="lg:col-span-7 rounded-3xl bg-slate-900/85 border border-white/10 p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setNotifSectionExpanded((prev) => !prev)}
                aria-expanded={notifSectionExpanded}
                className="min-h-[40px] flex items-center gap-2 text-left text-white font-display font-semibold text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-lg px-1"
              >
                <span>Notifications</span>
                <span className="text-xs font-mono-num text-slate-400">
                  ({notifications.length})
                </span>
                {notifSectionExpanded ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
                )}
              </button>

              {notifications.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllNotifications}
                  className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear all</span>
                </button>
              )}
            </div>

            {notifSectionExpanded && (
              <div className="mt-4 space-y-3">
                {notifications.length === 0 ? (
                  <div className="py-12 px-4 text-center rounded-2xl border border-dashed border-white/10">
                    <BellOff className="w-7 h-7 mx-auto text-slate-400" aria-hidden="true" />
                    <p className="mt-3 text-sm font-medium text-slate-200">All caught up</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Timer alerts and workspace updates will appear here.
                    </p>
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <article
                      key={notif.id}
                      className="rounded-2xl bg-white/[0.06] border border-white/10 p-4 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <span className="font-medium text-slate-200">{notif.appName}</span>
                            <span aria-hidden="true">·</span>
                            <span>{notif.timestamp}</span>
                          </div>
                          <h3 className="mt-1 text-sm font-semibold text-white">
                            {notif.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-300 leading-relaxed">
                            {notif.summary}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleNotification(notif.id)}
                            aria-expanded={Boolean(notif.expanded)}
                            aria-label={
                              notif.expanded
                                ? `Collapse notification ${notif.title}`
                                : `Expand notification ${notif.title}`
                            }
                            className="min-h-[40px] min-w-[40px] rounded-xl text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors"
                          >
                            {notif.expanded ? (
                              <ChevronUp className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => dismissNotification(notif.id)}
                            aria-label={`Dismiss notification ${notif.title}`}
                            className="min-h-[40px] min-w-[40px] rounded-xl text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors"
                          >
                            <X className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {notif.expanded && (
                        <div className="mt-3 pt-3 border-t border-white/10 space-y-3">
                          <p className="text-xs text-slate-200 leading-relaxed">{notif.details}</p>
                          <button
                            type="button"
                            onClick={() => openApp(notif.appId)}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--nova-accent)] hover:bg-[var(--nova-accent-hover)] text-white text-xs font-medium transition-colors"
                          >
                            Open {notif.appName}
                          </button>
                        </div>
                      )}
                    </article>
                  ))
                )}
              </div>
            )}
          </section>
        </div>

        {/* Bottom Close Grab Handle */}
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setShadeOpen(false)}
            aria-label="Collapse shade"
            className="min-h-[40px] px-6 inline-flex items-center justify-center group"
          >
            <span className="w-14 h-1.5 rounded-full bg-white/30 group-hover:bg-white/60 transition-colors" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
