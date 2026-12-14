import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Slider,
  FormControlLabel,
  Switch,
  Button,
  Chip,
  Divider,
} from '@mui/material';
import { Sliders, Camera, VideoOff, Video, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface LiveInspectorControlsProps {
  isStreaming: boolean;
  onToggleStream: () => void;
  confidenceThreshold: number;
  onConfidenceChange: (val: number) => void;
  showBoxes: boolean;
  onToggleBoxes: (val: boolean) => void;
  showLabels: boolean;
  onToggleLabels: (val: boolean) => void;
  onTakeSnapshot: () => void;
  defectCount: number;
}

export const LiveInspectorControls: React.FC<LiveInspectorControlsProps> = ({
  isStreaming,
  onToggleStream,
  confidenceThreshold,
  onConfidenceChange,
  showBoxes,
  onToggleBoxes,
  showLabels,
  onToggleLabels,
  onTakeSnapshot,
  defectCount,
}) => {
  return (
    <Card
      sx={{
        borderRadius: 3,
        border: '1px solid #E2E8F0',
        boxShadow: '0px 1px 3px 0px rgba(15, 23, 42, 0.05)',
        height: '100%',
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 2.5 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              backgroundColor: 'rgba(16, 185, 129, 0.08)',
              color: '#10B981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Sliders size={18} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1.05rem' }}>
              Live Stream Controls
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Real-time camera & HUD overlays
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {/* Start/Stop Camera Toggle Button */}
          <Button
            variant="contained"
            size="large"
            fullWidth
            color={isStreaming ? 'error' : 'primary'}
            startIcon={isStreaming ? <VideoOff size={18} /> : <Video size={18} />}
            onClick={onToggleStream}
            sx={{
              py: 1.3,
              fontWeight: 700,
              borderRadius: 2.5,
            }}
          >
            {isStreaming ? 'Stop Camera Stream' : 'Start Camera Stream'}
          </Button>

          {/* Defect Status */}
          <Box
            sx={{
              p: 2,
              borderRadius: 2.5,
              backgroundColor: defectCount > 0 ? '#FEF2F2' : '#ECFDF5',
              border: `1px solid ${defectCount > 0 ? '#FECACA' : '#A7F3D0'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
              {defectCount > 0 ? (
                <ShieldAlert size={20} style={{ color: '#EF4444' }} />
              ) : (
                <CheckCircle2 size={20} style={{ color: '#10B981' }} />
              )}
              <Typography variant="body2" sx={{ fontWeight: 700, color: defectCount > 0 ? '#7F1D1D' : '#064E3B' }}>
                {defectCount > 0 ? `${defectCount} Defect Flagged` : 'Passed All Scans'}
              </Typography>
            </Box>
            <Chip
              label={defectCount > 0 ? 'ALERT' : 'CLEAR'}
              size="small"
              sx={{
                fontWeight: 800,
                fontSize: '0.65rem',
                backgroundColor: defectCount > 0 ? '#EF4444' : '#10B981',
                color: '#FFFFFF',
              }}
            />
          </Box>

          {/* Confidence Slider */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.85rem' }}>
                Detection Confidence Threshold
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 700, color: '#10B981' }}>
                {confidenceThreshold}%
              </Typography>
            </Box>
            <Slider
              value={confidenceThreshold}
              onChange={(_, val) => onConfidenceChange(val as number)}
              min={50}
              max={99}
              step={1}
              valueLabelDisplay="auto"
              valueLabelFormat={(val) => `${val}%`}
              sx={{ color: '#10B981' }}
            />
          </Box>

          <Divider />

          {/* Overlay Switches */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={showBoxes}
                  onChange={(e) => onToggleBoxes(e.target.checked)}
                  color="primary"
                  size="small"
                />
              }
              label={
                <Typography variant="body2" sx={{ fontSize: '0.85rem', fontWeight: 500 }}>
                  Show Real-Time Bounding Boxes
                </Typography>
              }
            />

            <FormControlLabel
              control={
                <Switch
                  checked={showLabels}
                  onChange={(e) => onToggleLabels(e.target.checked)}
                  color="primary"
                  size="small"
                  disabled={!showBoxes}
                />
              }
              label={
                <Typography variant="body2" sx={{ fontSize: '0.85rem', fontWeight: 500 }}>
                  Show Defect Labels & Confidence %
                </Typography>
              }
            />
          </Box>

          <Divider />

          {/* Freeze Frame Snapshot Button */}
          <Button
            variant="outlined"
            size="medium"
            fullWidth
            startIcon={<Camera size={18} />}
            onClick={onTakeSnapshot}
            disabled={!isStreaming}
            sx={{
              py: 1.1,
              fontWeight: 600,
              borderRadius: 2.5,
            }}
          >
            Capture Freeze Frame Snapshot
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default LiveInspectorControls;
