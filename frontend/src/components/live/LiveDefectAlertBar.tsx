import React from 'react';
import { Box, Alert, Typography, Button, Chip } from '@mui/material';
import { AlertTriangle, Volume2, VolumeX, ShieldAlert } from 'lucide-react';

interface LiveDefectAlertBarProps {
  activeDefectType: string | null;
  confidence: number;
  onDismiss?: () => void;
}

export const LiveDefectAlertBar: React.FC<LiveDefectAlertBarProps> = ({
  activeDefectType,
  confidence,
  onDismiss,
}) => {
  const [muted, setMuted] = React.useState(false);

  if (!activeDefectType) return null;

  return (
    <Box sx={{ mb: 3 }} className="animate-bounce">
      <Alert
        severity="error"
        icon={<AlertTriangle size={22} />}
        action={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button
              size="small"
              color="inherit"
              onClick={() => setMuted(!muted)}
              startIcon={muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              sx={{ fontSize: '0.75rem', fontWeight: 600 }}
            >
              {muted ? 'Muted' : 'Audio On'}
            </Button>
            {onDismiss && (
              <Button size="small" color="inherit" onClick={onDismiss} sx={{ fontSize: '0.75rem' }}>
                Dismiss
              </Button>
            )}
          </Box>
        }
        sx={{
          borderRadius: 3,
          backgroundColor: '#FEF2F2',
          border: '1px solid #FECACA',
          color: '#7F1D1D',
          boxShadow: '0 4px 12px rgba(239, 68, 68, 0.15)',
          '& .MuiAlert-icon': { color: '#EF4444' },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, fontSize: '0.9rem' }}>
            CRITICAL DEFECT DETECTED ON SCREEN:
          </Typography>

          <Chip
            label={`${activeDefectType.toUpperCase()} (${(confidence * 100).toFixed(1)}%)`}
            size="small"
            sx={{
              fontWeight: 800,
              fontSize: '0.75rem',
              backgroundColor: '#EF4444',
              color: '#FFFFFF',
            }}
          />

          <Typography variant="body2" sx={{ fontSize: '0.8rem', color: '#991B1B' }}>
            Sub-millimeter missing stone identified in Center Solitaire Setting. Flagged for Inspector Sign-off.
          </Typography>
        </Box>
      </Alert>
    </Box>
  );
};

export default LiveDefectAlertBar;
