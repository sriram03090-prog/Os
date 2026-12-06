import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Home } from 'lucide-react';
import { useOS } from '../../context/OSContext';

interface AppShellProps {
  title: string;
  subtitle?: string;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  title,
  subtitle,
  headerActions,
  children,
}) => {
  const { closeApp } = useOS();

  return (
    <motion.div
      key={`app-shell-${title}`}
      initial={{ opacity: 0, scale: 0.96, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: 14 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      role="region"
      aria-label={`${title} application`}
      className="relative z-30 flex-1 flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden"
    >
      {/* Compact OS App Top Bar */}
      <div className="h-14 px-3 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={closeApp}
            aria-label="Return to Home Screen"
            className="min-h-[44px] min-w-[44px] -ml-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nova-accent)]"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-base font-semibold tracking-tight truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">{headerActions}</div>
      </div>

      {/* App Main Content */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">{children}</div>

      {/* Bottom Gesture / Home Navigation Bar */}
      <div className="h-11 pb-safe border-t border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md flex items-center justify-center shrink-0">
        <button
          type="button"
          onClick={closeApp}
          aria-label="Go to Home Screen"
          className="min-h-[40px] px-8 flex items-center justify-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors group"
        >
          <Home className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="w-20 h-1 rounded-full bg-slate-300 dark:bg-slate-600 group-hover:bg-[var(--nova-accent)] transition-colors" />
        </button>
      </div>
    </motion.div>
  );
};
