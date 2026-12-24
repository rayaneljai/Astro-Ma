import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, getTranslation } from '../utils/i18n';

export type ThemeMode = 'dark' | 'light' | 'system';
export type TextSize = 'normal' | 'large' | 'xlarge';

export interface SettingsContextType {
  theme: ThemeMode;
  effectiveTheme: 'dark' | 'light';
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  astrophotographyMode: boolean;
  setAstrophotographyMode: (enabled: boolean) => void;
  toggleAstrophotographyMode: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  highContrast: boolean;
  setHighContrast: (enabled: boolean) => void;
  textSize: TextSize;
  setTextSize: (size: TextSize) => void;
  reducedMotion: boolean;
  setReducedMotion: (enabled: boolean) => void;
  isSettingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  t: (key: string) => string;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const readStorage = (key: string): string | null => {
    try {
      return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  };

  const writeStorage = (key: string, value: string): void => {
    try {
      if (typeof window !== 'undefined') window.localStorage.setItem(key, value);
    } catch {
      // Ignore quota / privacy mode storage errors
    }
  };

  // Theme state
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const saved = readStorage('astroma_theme');
    if (saved === 'dark' || saved === 'light' || saved === 'system') return saved;
    return 'dark';
  });

  const [systemIsDark, setSystemIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return true;
  });

  // Language state: locked to French ('fr')
  const [language, setLanguageState] = useState<Language>('fr');

  useEffect(() => {
    try {
      localStorage.removeItem('astroma_lang');
      localStorage.removeItem('astroma_night_mode');
      document.documentElement.classList.remove('night-vision');
    } catch {
      // ignore
    }
  }, []);

  // Astrophotography Mode state (hides UI overlays for pristine screenshots & celestial wallpapers)
  const [astrophotographyMode, setAstrophotographyModeState] = useState<boolean>(false);

  const setAstrophotographyMode = (enabled: boolean) => {
    setAstrophotographyModeState(enabled);
  };

  const toggleAstrophotographyMode = () => {
    setAstrophotographyModeState((prev) => !prev);
  };

  // Keyboard shortcut listener: Pressing 'Escape' or 'H' toggles Astrophotography UI hiding
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === 'Escape' && astrophotographyMode) {
        setAstrophotographyModeState(false);
      } else if (e.key === 'h' || e.key === 'H') {
        toggleAstrophotographyMode();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [astrophotographyMode]);

  // Readability & Accessibility states
  const [highContrast, setHighContrastState] = useState<boolean>(() => {
    return readStorage('astroma_high_contrast') === 'true';
  });

  const [textSize, setTextSizeState] = useState<TextSize>(() => {
    const saved = readStorage('astroma_text_size');
    if (saved === 'normal' || saved === 'large' || saved === 'xlarge') return saved;
    return 'normal';
  });

  const [reducedMotion, setReducedMotionState] = useState<boolean>(() => {
    return readStorage('astroma_reduced_motion') === 'true';
  });

  // Modal open/close state
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Listen to system dark mode changes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemIsDark(e.matches);
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const effectiveTheme: 'dark' | 'light' = theme === 'system' ? (systemIsDark ? 'dark' : 'light') : theme;

  // Apply classes to document.documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (effectiveTheme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }

    if (astrophotographyMode) {
      root.classList.add('astrophotography-mode');
    } else {
      root.classList.remove('astrophotography-mode');
    }

    if (highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    root.classList.remove('text-size-large', 'text-size-xlarge');
    if (textSize === 'large') root.classList.add('text-size-large');
    if (textSize === 'xlarge') root.classList.add('text-size-xlarge');

    if (reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }

    root.setAttribute('lang', language);
  }, [effectiveTheme, astrophotographyMode, highContrast, textSize, reducedMotion, language]);

  // Setters with persistence
  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    writeStorage('astroma_theme', newTheme);
  };

  const toggleTheme = () => {
    const nextTheme: ThemeMode = effectiveTheme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  };

  const setLanguage = (_newLang: Language) => {
    setLanguageState('fr');
  };

  const toggleLanguage = () => {
    setLanguageState('fr');
  };

  const setHighContrast = (enabled: boolean) => {
    setHighContrastState(enabled);
    writeStorage('astroma_high_contrast', String(enabled));
  };

  const setTextSize = (size: TextSize) => {
    setTextSizeState(size);
    writeStorage('astroma_text_size', size);
  };

  const setReducedMotion = (enabled: boolean) => {
    setReducedMotionState(enabled);
    writeStorage('astroma_reduced_motion', String(enabled));
  };

  const openSettings = () => setIsSettingsOpen(true);
  const closeSettings = () => setIsSettingsOpen(false);

  const t = (key: string) => getTranslation(key, language);

  return (
    <SettingsContext.Provider
      value={{
        theme,
        effectiveTheme,
        setTheme,
        toggleTheme,
        astrophotographyMode,
        setAstrophotographyMode,
        toggleAstrophotographyMode,
        language,
        setLanguage,
        toggleLanguage,
        highContrast,
        setHighContrast,
        textSize,
        setTextSize,
        reducedMotion,
        setReducedMotion,
        isSettingsOpen,
        openSettings,
        closeSettings,
        t,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
