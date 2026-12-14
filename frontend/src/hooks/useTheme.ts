import { useTheme as useMuiTheme } from '@mui/material/styles';
import { colorTokens, typographyTokens, spacingTokens } from '../theme';

export function useTheme() {
  const muiTheme = useMuiTheme();
  return {
    muiTheme,
    colors: colorTokens,
    typography: typographyTokens,
    spacing: spacingTokens,
  };
}
