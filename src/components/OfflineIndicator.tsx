import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useSettings } from '../context/SettingsContext';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { language } = useSettings();
  const isEn = language === 'en';

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-[9985] flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-950/95 border border-amber-400/60 text-amber-100 text-xs font-orbitron shadow-2xl backdrop-blur-md hide-in-astrophoto"
    >
      <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
      <span>
        {isEn
          ? 'Offline mode — Cached planetary sheets remain available'
          : 'Mode hors-ligne — Vos fiches planétaires en cache restent accessibles'}
      </span>
    </div>
  );
};
