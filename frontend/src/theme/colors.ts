export const colorTokens = {
  // Light Mode Color Palette (Linear / Stripe / GitHub Light inspired)
  primary: {
    main: '#4F46E5',      // Indigo 600
    light: '#6366F1',     // Indigo 500
    dark: '#4338CA',      // Indigo 700
    contrastText: '#FFFFFF',
    states: {
      hover: '#4338CA',
      selected: 'rgba(79, 70, 229, 0.08)',
      focus: 'rgba(79, 70, 229, 0.16)',
    },
  },
  secondary: {
    main: '#0F172A',      // Slate 900
    light: '#334155',     // Slate 700
    dark: '#020617',      // Slate 950
    contrastText: '#FFFFFF',
  },
  background: {
    default: '#F8FAFC',   // Slate 50
    paper: '#FFFFFF',     // Clean White Surface
    subtle: '#F1F5F9',    // Slate 100
    sidebar: '#FFFFFF',   // Sidebar Background
    topbar: '#FFFFFF',    // Topbar Background
  },
  text: {
    primary: '#0F172A',   // Slate 900
    secondary: '#475569', // Slate 600
    disabled: '#94A3B8',  // Slate 400
    subtle: '#64748B',    // Slate 500
  },
  border: {
    default: '#E2E8F0',   // Slate 200
    light: '#F1F5F9',     // Slate 100
    focus: '#6366F1',     // Indigo 500
  },
  status: {
    success: {
      main: '#10B981',    // Emerald 500
      light: '#D1FAE5',   // Emerald 100
      dark: '#059669',    // Emerald 600
      contrastText: '#064E3B',
    },
    warning: {
      main: '#F59E0B',    // Amber 500
      light: '#FEF3C7',   // Amber 100
      dark: '#D97706',    // Amber 600
      contrastText: '#78350F',
    },
    error: {
      main: '#EF4444',    // Rose 500
      light: '#FEE2E2',   // Rose 100
      dark: '#DC2626',    // Rose 600
      contrastText: '#7F1D1D',
    },
    info: {
      main: '#0EA5E9',    // Sky 500
      light: '#E0F2FE',   // Sky 100
      dark: '#0284C7',    // Sky 600
      contrastText: '#0C4A6E',
    },
  },
  neutral: {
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
    950: '#020617',
  },
};
