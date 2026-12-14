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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import { Sliders, Download, Film, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface VideoInspectorControlsProps {
  confidenceThreshold: number;
  onConfidenceChange: (val: number) => void;
  showBoxes: boolean;
  onToggleBoxes: (val: boolean) => void;
  showLabels: boolean;
  onToggleLabels: (val: boolean) => void;
  playbackSpeed: number;
  onSpeedChange: (speed: number) => void;
  onExportVideo: () => void;
  defectCount: number;
}

export const VideoInspectorControls: React.FC<VideoInspectorControlsProps> = ({
  confidenceThreshold,
  onConfidenceChange,
  showBoxes,
  onToggleBoxes,
  showLabels,
  onToggleLabels,
  playbackSpeed,
  onSpeedChange,
  onExportVideo,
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
              backgroundColor: 'rgba(14, 165, 233, 0.08)',
              color: '#0EA5E9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Sliders size={18} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1.05rem' }}>
              Video HUD Controls
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Playback speed & bounding box sensitivity
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {/* Defect Summary Status */}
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
                {defectCount > 0 ? `${defectCount} Defect Frames Flagged` : 'Video Passed All Checks'}
              </Typography>
            </Box>
            <Chip
              label={defectCount > 0 ? 'DEFECTS' : 'PASSED'}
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
                Frame Confidence Threshold
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 700, color: '#0EA5E9' }}>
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
              sx={{ color: '#0EA5E9' }}
            />
          </Box>

          {/* Playback Speed Selector */}
          <FormControl fullWidth size="small">
            <InputLabel id="playback-speed-label">Playback Speed</InputLabel>
            <Select
              labelId="playback-speed-label"
              value={playbackSpeed}
              label="Playback Speed"
              onChange={(e) => onSpeedChange(Number(e.target.value))}
            >
              <MenuItem value={0.5}>0.5x (Slow Motion Inspection)</MenuItem>
              <MenuItem value={1.0}>1.0x (Normal Speed)</MenuItem>
              <MenuItem value={1.5}>1.5x (Fast Scan)</MenuItem>
              <MenuItem value={2.0}>2.0x (High-Speed Overview)</MenuItem>
            </Select>
          </FormControl>

          <Divider />

          {/* Toggles */}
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
                  Render Bounding Box HUD Overlays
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
                  Render Defect Labels & Confidence %
                </Typography>
              }
            />
          </Box>

          <Divider />

          {/* Export Action */}
          <Button
            variant="contained"
            size="large"
            fullWidth
            startIcon={<Film size={18} />}
            onClick={onExportVideo}
            sx={{
              py: 1.2,
              fontWeight: 700,
              borderRadius: 2.5,
              backgroundColor: '#0EA5E9',
              '&:hover': { backgroundColor: '#0284C7' },
            }}
          >
            Export Processed Video (.mp4)
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default VideoInspectorControls;
