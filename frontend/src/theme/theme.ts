import { createTheme, responsiveFontSizes } from '@mui/material/styles';
import { colorTokens } from './colors';
import { typographyTokens } from './typography';
import { spacingTokens } from './spacing';
import { shadowTokens } from './shadows';
import { customComponentOverrides } from './components';

const baseTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: colorTokens.primary.main,
      light: colorTokens.primary.light,
      dark: colorTokens.primary.dark,
      contrastText: colorTokens.primary.contrastText,
    },
    secondary: {
      main: colorTokens.secondary.main,
      light: colorTokens.secondary.light,
      dark: colorTokens.secondary.dark,
      contrastText: colorTokens.secondary.contrastText,
    },
    background: {
      default: colorTokens.background.default,
      paper: colorTokens.background.paper,
    },
    text: {
      primary: colorTokens.text.primary,
      secondary: colorTokens.text.secondary,
      disabled: colorTokens.text.disabled,
    },
    divider: colorTokens.border.default,
    success: {
      main: colorTokens.status.success.main,
      light: colorTokens.status.success.light,
      dark: colorTokens.status.success.dark,
      contrastText: colorTokens.status.success.contrastText,
    },
    warning: {
      main: colorTokens.status.warning.main,
      light: colorTokens.status.warning.light,
      dark: colorTokens.status.warning.dark,
      contrastText: colorTokens.status.warning.contrastText,
    },
    error: {
      main: colorTokens.status.error.main,
      light: colorTokens.status.error.light,
      dark: colorTokens.status.error.dark,
      contrastText: colorTokens.status.error.contrastText,
    },
    info: {
      main: colorTokens.status.info.main,
      light: colorTokens.status.info.light,
      dark: colorTokens.status.info.dark,
      contrastText: colorTokens.status.info.contrastText,
    },
  },
  typography: {
    fontFamily: typographyTokens.fontFamily.sans,
    h1: {
      fontFamily: typographyTokens.fontFamily.display,
      fontWeight: typographyTokens.fontWeight.bold,
      fontSize: typographyTokens.fontSize['4xl'],
      letterSpacing: typographyTokens.letterSpacing.tight,
    },
    h2: {
      fontFamily: typographyTokens.fontFamily.display,
      fontWeight: typographyTokens.fontWeight.bold,
      fontSize: typographyTokens.fontSize['3xl'],
      letterSpacing: typographyTokens.letterSpacing.tight,
    },
    h3: {
      fontFamily: typographyTokens.fontFamily.display,
      fontWeight: typographyTokens.fontWeight.semibold,
      fontSize: typographyTokens.fontSize['2xl'],
    },
    h4: {
      fontFamily: typographyTokens.fontFamily.display,
      fontWeight: typographyTokens.fontWeight.semibold,
      fontSize: typographyTokens.fontSize.xl,
    },
    h5: {
      fontFamily: typographyTokens.fontFamily.display,
      fontWeight: typographyTokens.fontWeight.medium,
      fontSize: typographyTokens.fontSize.lg,
    },
    h6: {
      fontFamily: typographyTokens.fontFamily.display,
      fontWeight: typographyTokens.fontWeight.medium,
      fontSize: typographyTokens.fontSize.base,
    },
    subtitle1: {
      fontSize: typographyTokens.fontSize.base,
      fontWeight: typographyTokens.fontWeight.regular,
      color: colorTokens.text.secondary,
    },
    subtitle2: {
      fontSize: typographyTokens.fontSize.sm,
      fontWeight: typographyTokens.fontWeight.medium,
      color: colorTokens.text.secondary,
    },
    body1: {
      fontSize: typographyTokens.fontSize.sm,
      lineHeight: typographyTokens.lineHeight.normal,
    },
    body2: {
      fontSize: typographyTokens.fontSize.xs,
      lineHeight: typographyTokens.lineHeight.normal,
      color: colorTokens.text.secondary,
    },
    button: {
      fontWeight: typographyTokens.fontWeight.semibold,
      fontSize: typographyTokens.fontSize.sm,
    },
    caption: {
      fontSize: typographyTokens.fontSize.xs,
      color: colorTokens.text.subtle,
    },
    overline: {
      fontSize: typographyTokens.fontSize.xs,
      fontWeight: typographyTokens.fontWeight.semibold,
      letterSpacing: typographyTokens.letterSpacing.wider,
      textTransform: 'uppercase',
      color: colorTokens.text.subtle,
    },
  },
  shape: {
    borderRadius: spacingTokens.borderRadius.md,
  },
  shadows: [
    'none',
    shadowTokens.xs,
    shadowTokens.sm,
    shadowTokens.md,
    shadowTokens.lg,
    shadowTokens.xl,
    shadowTokens.dropdown,
    ...Array(18).fill('none'),
  ] as any,
  components: customComponentOverrides,
});

export const lightTheme = responsiveFontSizes(baseTheme);
