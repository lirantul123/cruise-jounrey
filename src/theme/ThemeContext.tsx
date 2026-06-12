import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

import { getSettings, saveSettings } from '../services/storageService';
import { AppSettings } from '../types/cruise';

interface ThemeContextValue {
  darkMode: boolean;
  colors: typeof lightColors;
  settings: AppSettings;
  toggleDarkMode: () => void;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
}

const lightColors = {
  background: '#f0f4f8',
  surface: '#ffffff',
  primary: '#006994',
  primaryLight: '#0099cc',
  accent: '#ff6b35',
  text: '#1a2332',
  textSecondary: '#5a6a7a',
  border: '#d0dae4',
  mapOverlay: 'rgba(255,255,255,0.92)',
  success: '#2ecc71',
  warning: '#f39c12',
  error: '#e74c3c',
  routeLine: '#006994',
  routeLineCompleted: '#2ecc71',
  nextStop: '#ff6b35',
  portMarker: '#006994',
  positionMarker: '#e74c3c',
};

const darkColors: typeof lightColors = {
  background: '#0a1628',
  surface: '#142238',
  primary: '#4db8e8',
  primaryLight: '#7dd3fc',
  accent: '#ff8c5a',
  text: '#e8f0f8',
  textSecondary: '#8899aa',
  border: '#2a3a50',
  mapOverlay: 'rgba(20,34,56,0.92)',
  success: '#3ddc84',
  warning: '#ffc048',
  error: '#ff6b6b',
  routeLine: '#4db8e8',
  routeLineCompleted: '#3ddc84',
  nextStop: '#ff8c5a',
  portMarker: '#4db8e8',
  positionMarker: '#ff6b6b',
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [settings, setSettings] = useState<AppSettings>({
    darkMode: systemScheme === 'dark',
    proximityAlertNm: 10,
    notificationsEnabled: true,
  });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getSettings().then((stored) => {
      setSettings(stored);
      setLoaded(true);
    });
  }, []);

  const toggleDarkMode = () => {
    const next = { ...settings, darkMode: !settings.darkMode };
    setSettings(next);
    saveSettings(next);
  };

  const updateSettings = async (partial: Partial<AppSettings>) => {
    const next = { ...settings, ...partial };
    setSettings(next);
    await saveSettings(next);
  };

  const value = useMemo<ThemeContextValue>(
    () => ({
      darkMode: settings.darkMode,
      colors: settings.darkMode ? darkColors : lightColors,
      settings,
      toggleDarkMode,
      updateSettings,
    }),
    [settings],
  );

  if (!loaded) return null;

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
