import React from 'react';
import { Card, CardContent, Typography, Box, Chip } from '@mui/material';
import { Activity, Cpu, Zap, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface TelemetryHudPanelProps {
  fps: number;
  latencyMs: number;
  engineConnected: boolean;
  defectCount: number;
}

export const TelemetryHudPanel: React.FC<TelemetryHudPanelProps> = ({
  fps = 29.8,
  latencyMs = 3.8,
  engineConnected = true,
  defectCount = 1,
}) => {
  return (
    <Card
      sx={{
        borderRadius: 3,
        border: '1px solid #E2E8F0',
        boxShadow: '0px 1px 3px 0px rgba(15, 23, 42, 0.05)',
        mb: 3,
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' },
            gap: 2,
          }}
        >
          {/* 1. FPS Counter */}
          <Box sx={{ p: 1.5, borderRadius: 2, backgroundColor: 'neutral.100', border: '1px solid #E2E8F0' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.65rem' }}>
                STREAM FPS
              </Typography>
              <Activity size={14} style={{ color: '#10B981' }} />
            </Box>
            <Typography variant="h6" sx={{ fontFamily: 'monospace', fontWeight: 800, color: 'text.primary' }}>
              {fps.toFixed(1)} <Typography component="span" variant="caption" sx={{ fontSize: '0.7rem' }}>FPS</Typography>
            </Typography>
          </Box>

          {/* 2. Latency */}
          <Box sx={{ p: 1.5, borderRadius: 2, backgroundColor: 'neutral.100', border: '1px solid #E2E8F0' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.65rem' }}>
                INFERENCE LATENCY
              </Typography>
              <Zap size={14} style={{ color: '#0EA5E9' }} />
            </Box>
            <Typography variant="h6" sx={{ fontFamily: 'monospace', fontWeight: 800, color: 'text.primary' }}>
              {latencyMs.toFixed(1)} <Typography component="span" variant="caption" sx={{ fontSize: '0.7rem' }}>ms</Typography>
            </Typography>
          </Box>

          {/* 3. Engine Status */}
          <Box sx={{ p: 1.5, borderRadius: 2, backgroundColor: 'neutral.100', border: '1px solid #E2E8F0' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.65rem' }}>
                YOLO ENGINE
              </Typography>
              <Cpu size={14} style={{ color: engineConnected ? '#10B981' : '#F59E0B' }} />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mt: 0.5 }}>
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: engineConnected ? '#10B981' : '#F59E0B',
                }}
                className="animate-pulse"
              />
              <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.8rem', color: 'text.primary' }}>
                {engineConnected ? 'OPERATIONAL' : 'SIMULATED'}
              </Typography>
            </Box>
          </Box>

          {/* 4. Active Defect Count */}
          <Box
            sx={{
              p: 1.5,
              borderRadius: 2,
              backgroundColor: defectCount > 0 ? '#FEF2F2' : '#ECFDF5',
              border: `1px solid ${defectCount > 0 ? '#FECACA' : '#A7F3D0'}`,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: defectCount > 0 ? '#B91C1C' : '#047857', fontSize: '0.65rem' }}>
                DEFECTS ON SCREEN
              </Typography>
              {defectCount > 0 ? <ShieldAlert size={14} style={{ color: '#EF4444' }} /> : <CheckCircle2 size={14} style={{ color: '#10B981' }} />}
            </Box>
            <Typography variant="h6" sx={{ fontFamily: 'monospace', fontWeight: 800, color: defectCount > 0 ? '#7F1D1D' : '#064E3B' }}>
              {defectCount} {defectCount === 1 ? 'DEFECT' : 'DEFECTS'}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default TelemetryHudPanel;
