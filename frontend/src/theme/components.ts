import { Components, Theme } from '@mui/material/styles';
import { colorTokens } from './colors';
import { spacingTokens } from './spacing';
import { shadowTokens } from './shadows';
import { typographyTokens } from './typography';

export const customComponentOverrides: Components<Theme> = {
  MuiCssBaseline: {
    styleOverrides: {
      '*': {
        boxSizing: 'border-box',
        margin: 0,
        padding: 0,
      },
      html: {
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
        height: '100%',
        width: '100%',
      },
      body: {
        height: '100%',
        width: '100%',
        backgroundColor: colorTokens.background.default,
        color: colorTokens.text.primary,
        fontFamily: typographyTokens.fontFamily.sans,
      },
      '#root': {
        height: '100%',
        width: '100%',
      },
    },
  },
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: `${spacingTokens.borderRadius.md}px`,
        textTransform: 'none',
        fontWeight: typographyTokens.fontWeight.semibold,
        fontSize: typographyTokens.fontSize.sm,
        padding: '8px 16px',
        boxShadow: 'none',
        transition: 'all 0.15s ease-in-out',
        '&:hover': {
          boxShadow: 'none',
        },
      },
      contained: {
        backgroundColor: colorTokens.primary.main,
        color: colorTokens.primary.contrastText,
        '&:hover': {
          backgroundColor: colorTokens.primary.dark,
        },
      },
      outlined: {
        borderColor: colorTokens.border.default,
        color: colorTokens.text.primary,
        backgroundColor: colorTokens.background.paper,
        '&:hover': {
          backgroundColor: colorTokens.background.subtle,
          borderColor: colorTokens.neutral[300],
        },
      },
      text: {
        color: colorTokens.text.primary,
        '&:hover': {
          backgroundColor: colorTokens.neutral[100],
        },
      },
    },
  },
  MuiCard: {
    styleOverrides: {
      root: {
        borderRadius: `${spacingTokens.borderRadius.lg}px`,
        border: `1px solid ${colorTokens.border.default}`,
        boxShadow: shadowTokens.xs,
        backgroundColor: colorTokens.background.paper,
        backgroundImage: 'none',
      },
    },
  },
  MuiPaper: {
    styleOverrides: {
      root: {
        backgroundImage: 'none',
      },
      elevation1: {
        boxShadow: shadowTokens.sm,
        border: `1px solid ${colorTokens.border.default}`,
      },
      elevation2: {
        boxShadow: shadowTokens.md,
        border: `1px solid ${colorTokens.border.default}`,
      },
    },
  },
  MuiTooltip: {
    styleOverrides: {
      tooltip: {
        backgroundColor: colorTokens.secondary.dark,
        color: '#FFFFFF',
        fontSize: typographyTokens.fontSize.xs,
        fontWeight: typographyTokens.fontWeight.medium,
        borderRadius: `${spacingTokens.borderRadius.sm}px`,
        padding: '6px 10px',
        boxShadow: shadowTokens.md,
      },
      arrow: {
        color: colorTokens.secondary.dark,
      },
    },
  },
  MuiDrawer: {
    styleOverrides: {
      paper: {
        backgroundColor: colorTokens.background.sidebar,
        borderRight: `1px solid ${colorTokens.border.default}`,
        boxShadow: 'none',
      },
    },
  },
  MuiBreadcrumbs: {
    styleOverrides: {
      root: {
        fontSize: typographyTokens.fontSize.sm,
        color: colorTokens.text.secondary,
      },
      separator: {
        color: colorTokens.text.disabled,
      },
    },
  },
  MuiChip: {
    styleOverrides: {
      root: {
        borderRadius: `${spacingTokens.borderRadius.sm}px`,
        fontWeight: typographyTokens.fontWeight.medium,
        fontSize: typographyTokens.fontSize.xs,
      },
    },
  },
};
