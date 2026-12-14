import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';
import { Gem } from 'lucide-react';

export const LoadingRoute: React.FC = () => {
  return (
    <Box
      sx={{
        minHeight: '60vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          color: 'primary.main',
        }}
      >
        <Gem size={28} className="animate-pulse" />
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', letterSpacing: '-0.02em' }}>
          GemsGuard AI
        </Typography>
      </Box>

      <CircularProgress size={28} thickness={4} sx={{ color: 'primary.main', mt: 1 }} />
      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
        Loading workstation module...
      </Typography>
    </Box>
  );
};
