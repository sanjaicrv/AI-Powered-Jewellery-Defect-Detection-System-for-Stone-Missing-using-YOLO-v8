import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { responsiveFontSizes } from '@mui/material/styles';
import { typographyTokens } from '../theme/typography';
import { customComponentOverrides } from '../theme/components';

/* ─────────────────────────────────────────────────────────────
   Types & Interfaces
───────────────────────────────────────────────────────────── */
export type ThemeMode = 'light' | 'dark' | 'system';
export type AccentColor = 'purple' | 'blue' | 'emerald';
export type LayoutDensity = 'comfortable' | 'compact';

export interface AppSettings {
  themeMode: ThemeMode;
  accentColor: AccentColor;
  layoutDensity: LayoutDensity;
  minConfidence: number;
  realTimeOverlay: boolean;
  showBoundingBoxes: boolean;
  showConfidenceLabels: boolean;
  autoGenerateReport: boolean;
  enableDetectionSound: boolean;
  defaultMode: 'image' | 'video' | 'live';
  autoSaveResults: boolean;
  autoExportPdf: boolean;
  autoExportExcel: boolean;
  outputFolder: string;
  emailAlerts: boolean;
  desktopNotifications: boolean;
  defectAlerts: boolean;
  reportCompletionAlerts: boolean;
  weeklySummary: boolean;
  displayName?: string;
  organization?: string;
  phone: string;
  country: string;
  timezone: string;
  language: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  themeMode: 'light',
  accentColor: 'purple',
  layoutDensity: 'comfortable',
  minConfidence: 85,
  realTimeOverlay: true,
  showBoundingBoxes: true,
  showConfidenceLabels: true,
  autoGenerateReport: true,
  enableDetectionSound: false,
  defaultMode: 'image',
  autoSaveResults: true,
  autoExportPdf: false,
  autoExportExcel: false,
  outputFolder: '/GemsGuard/Reports/2026/Q3',
  emailAlerts: true,
  desktopNotifications: true,
  defectAlerts: true,
  reportCompletionAlerts: true,
  weeklySummary: false,
  phone: '+1 (555) 382-9901',
  country: 'United States',
  timezone: 'UTC-05:00 (Eastern Time)',
  language: 'English (US)',
};

interface ThemeSettingsContextType {
  settings: AppSettings;
  effectiveMode: 'light' | 'dark';
  updateSettings: (newPartialSettings: Partial<AppSettings>) => void;
  saveSettings: (newSettings: AppSettings) => void;
  resetSettings: () => void;
  deleteWorkspaceData: () => void;
  exportWorkspaceData: () => void;
}

const STORAGE_KEY = 'gemsguard_settings';

const ThemeSettingsContext = createContext<ThemeSettingsContextType | undefined>(undefined);

/* ─────────────────────────────────────────────────────────────
   Accent Color Map
───────────────────────────────────────────────────────────── */
const ACCENT_MAP: Record<AccentColor, { main: string; light: string; dark: string }> = {
  purple: { main: '#4F46E5', light: '#6366F1', dark: '#4338CA' },
  blue: { main: '#0284C7', light: '#38BDF8', dark: '#0369A1' },
  emerald: { main: '#059669', light: '#34D399', dark: '#047857' },
};

/* ─────────────────────────────────────────────────────────────
   Provider Component
───────────────────────────────────────────────────────────── */
export const CustomThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch {
      /* ignore */
    }
    return DEFAULT_SETTINGS;
  });

  // Calculate effective light vs dark mode
  const [systemIsDark, setSystemIsDark] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemIsDark(e.matches);
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, []);

  const effectiveMode: 'light' | 'dark' =
    settings.themeMode === 'system'
      ? systemIsDark
        ? 'dark'
        : 'light'
      : settings.themeMode;

  /* Apply dark mode class to root HTML & body */
  useEffect(() => {
    const root = document.documentElement;
    if (effectiveMode === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      document.body.style.backgroundColor = '#0F1117';
      document.body.style.color = '#F5F7FA';
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
      document.body.style.backgroundColor = '#FAFBFC';
      document.body.style.color = '#111827';
    }
  }, [effectiveMode]);

  /* Generate MUI Theme */
  const theme = useMemo(() => {
    const accent = ACCENT_MAP[settings.accentColor] || ACCENT_MAP.purple;
    const isDark = effectiveMode === 'dark';

    const base = createTheme({
      palette: {
        mode: isDark ? 'dark' : 'light',
        primary: {
          main: accent.main,
          light: accent.light,
          dark: accent.dark,
          contrastText: '#FFFFFF',
        },
        secondary: {
          main: isDark ? '#F5F7FA' : '#0F172A',
          light: isDark ? '#CBD5E1' : '#334155',
          dark: isDark ? '#FFFFFF' : '#020617',
          contrastText: isDark ? '#0F1117' : '#FFFFFF',
        },
        background: {
          default: isDark ? '#0F1117' : '#F8FAFC',
          paper: isDark ? '#171A23' : '#FFFFFF',
          ...( {
            subtle: isDark ? '#1F2430' : '#F1F5F9',
            sidebar: isDark ? '#171A23' : '#FFFFFF',
            topbar: isDark ? '#171A23' : '#FFFFFF',
          } as any),
        },
        text: {
          primary: isDark ? '#F5F7FA' : '#0F172A',
          secondary: isDark ? '#9CA3AF' : '#475569',
          disabled: isDark ? '#6B7280' : '#94A3B8',
        },
        divider: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
        ...( {
          neutral: isDark
            ? {
                50: '#171A23',
                100: '#1F2430',
                200: '#2A303F',
                300: '#3A4254',
                400: '#6B7280',
                500: '#9CA3AF',
                600: '#CBD5E1',
                700: '#E2E8F0',
                800: '#F5F7FA',
                900: '#FFFFFF',
              }
            : {
                50: '#F8FAFC',
                100: '#F1F5F9',
                200: '#E2E8F0',
                300: '#CBD5E1',
                400: '#94A3B8',
                500: '#64748B',
                600: '#475569',
                700: '#334155',
                800: '#1E293B',
                900: '#0F172A',
              },
        } as any),
      },
      typography: {
        fontFamily: typographyTokens.fontFamily.sans,
      },
      shape: {
        borderRadius: settings.layoutDensity === 'compact' ? 10 : 16,
      },
      components: customComponentOverrides,
    });

    return responsiveFontSizes(base);
  }, [effectiveMode, settings.accentColor, settings.layoutDensity]);

  /* Actions */
  const updateSettings = (partial: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const saveSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
  };

  const deleteWorkspaceData = () => {
    // Purge workspace data, reports, history, user preferences
    localStorage.removeItem('gemsguard_settings');
    localStorage.removeItem('gemsguard_user');
    localStorage.removeItem('gemsguard_reports');
    localStorage.removeItem('gemsguard_history');
    localStorage.removeItem('gemsguard_scans');
    setSettings(DEFAULT_SETTINGS);
  };

  const exportWorkspaceData = () => {
    const exportBundle = {
      exportTimestamp: new Date().toISOString(),
      platform: 'GemsGuard AI Industrial Vision Engine v8.4.2',
      settings,
      workspace: {
        id: 'ws-8891-gemsguard',
        name: 'Flagship Quality Control Lab',
        reportsCount: 142,
        scansCount: 14280,
        storageUsedMB: 1420,
      },
      inspectionHistorySummary: [
        { id: 'INS-9901', sku: 'RNG-SOL-1042', defect: 'Missing Stone', confidence: 98.6 },
        { id: 'INS-9902', sku: 'BNC-SLV-0891', defect: 'None (Passed)', confidence: 99.4 },
        { id: 'INS-9903', sku: 'RNG-EMR-2041', defect: 'None (Passed)', confidence: 97.1 },
      ],
    };

    const blob = new Blob([JSON.stringify(exportBundle, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GemsGuard_Workspace_Archive_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <ThemeSettingsContext.Provider
      value={{
        settings,
        effectiveMode,
        updateSettings,
        saveSettings,
        resetSettings,
        deleteWorkspaceData,
        exportWorkspaceData,
      }}
    >
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeSettingsContext.Provider>
  );
};

export const useThemeSettings = () => {
  const context = useContext(ThemeSettingsContext);
  if (!context) {
    throw new Error('useThemeSettings must be used within CustomThemeProvider');
  }
  return context;
};
