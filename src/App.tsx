import React from 'react';
import { AnimatePresence } from 'motion/react';
import { OSProvider, useOS } from './context/OSContext';
import { WallpaperLayer } from './components/os/AppIcon';
import { StatusBar } from './components/os/StatusBar';
import { LockScreen } from './components/os/LockScreen';
import { HomeScreen } from './components/os/HomeScreen';
import { QuickSettingsShade } from './components/os/QuickSettingsShade';
import { AppDrawer } from './components/os/AppDrawer';
import { OfflineBanner } from './components/os/PWAInstallControl';
import { CalculatorApp } from './components/apps/CalculatorApp';
import { ClockApp } from './components/apps/ClockApp';
import { CalendarApp } from './components/apps/CalendarApp';
import { NotesApp } from './components/apps/NotesApp';
import { SettingsApp } from './components/apps/SettingsApp';
import { FileManagerApp } from './components/apps/FileManagerApp';
import { GalleryApp } from './components/apps/GalleryApp';
import { BrowserApp } from './components/apps/BrowserApp';

const ActiveAppRouter: React.FC = () => {
  const { activeApp } = useOS();
  switch (activeApp) {
    case 'calculator':
      return <CalculatorApp />;
    case 'clock':
      return <ClockApp />;
    case 'calendar':
      return <CalendarApp />;
    case 'notes':
      return <NotesApp />;
    case 'settings':
      return <SettingsApp />;
    case 'files':
      return <FileManagerApp />;
    case 'gallery':
      return <GalleryApp />;
    case 'browser':
      return <BrowserApp />;
    default:
      return null;
  }
};

const NOVAWorkspace: React.FC = () => {
  const { state, isLocked, activeApp, shadeOpen, drawerOpen } = useOS();
  const isCompactMode = state.settings.layoutMode === 'compact';

  // Visual brightness dimming overlay (30%–100% maps to 0.56–0 overlay opacity)
  const dimOpacity = Math.max(0, ((100 - state.quickSettings.brightness) / 70) * 0.56);

  return (
    <div
      className={`h-[100dvh] w-full overflow-hidden flex items-center justify-center bg-slate-950 ${
        isCompactMode ? 'lg:p-6' : ''
      }`}
    >
      <div
        data-testid="nova-os-viewport"
        data-locked={isLocked ? 'true' : 'false'}
        data-active-app={activeApp ?? 'home'}
        className={`relative w-full h-full flex flex-col overflow-hidden bg-slate-950 ${
          isCompactMode
            ? 'lg:max-w-[430px] lg:max-h-[880px] lg:rounded-[40px] lg:ring-4 lg:ring-slate-800 lg:shadow-2xl'
            : ''
        }`}
      >
        {/* Global Wallpaper Layer behind Home Screen */}
        <WallpaperLayer
          wallpaperId={state.settings.wallpaperId}
          blurred={shadeOpen || drawerOpen}
        />

        {/* Top OS Status Bar */}
        {!isLocked && <StatusBar />}

        {/* Main Workspace: Home Screen or Active System App */}
        {!isLocked && (
          <div
            aria-hidden={shadeOpen || drawerOpen}
            className="relative flex-1 min-h-0 flex flex-col overflow-hidden"
          >
            {!activeApp ? (
              <HomeScreen />
            ) : (
              <AnimatePresence mode="wait">
                <ActiveAppRouter />
              </AnimatePresence>
            )}
          </div>
        )}

        {/* Quick Settings & Notification Centre Shade */}
        <AnimatePresence>{!isLocked && shadeOpen && <QuickSettingsShade />}</AnimatePresence>

        {/* App Drawer */}
        <AnimatePresence>{!isLocked && drawerOpen && <AppDrawer />}</AnimatePresence>

        {/* Lock Screen Overlay */}
        <AnimatePresence>{isLocked && <LockScreen />}</AnimatePresence>

        {/* Offline Connectivity Indicator */}
        <OfflineBanner />

        {/* Brightness Prototype Visual Dimmer */}
        {dimOpacity > 0.005 && (
          <div
            aria-hidden="true"
            className="fixed inset-0 z-[60] bg-black pointer-events-none transition-opacity duration-150"
            style={{ opacity: dimOpacity }}
          />
        )}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <OSProvider>
      <NOVAWorkspace />
    </OSProvider>
  );
}
