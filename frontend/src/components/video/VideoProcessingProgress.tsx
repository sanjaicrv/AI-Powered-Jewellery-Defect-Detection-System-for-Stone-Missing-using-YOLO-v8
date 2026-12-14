import React from 'react';
import { Card, CardContent, Typography, Box, LinearProgress, Chip } from '@mui/material';
import { Cpu, CheckCircle2, Loader2 } from 'lucide-react';

interface VideoProcessingProgressProps {
  currentFrame: number;
  totalFrames: number;
  isProcessing: boolean;
  onComplete?: () => void;
}

export const VideoProcessingProgress: React.FC<VideoProcessingProgressProps> = ({
  currentFrame,
  totalFrames,
  isProcessing,
}) => {
  const percentage = Math.min(Math.round((currentFrame / Math.max(totalFrames, 1)) * 100), 100);
  const isFinished = percentage === 100 && !isProcessing;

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
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 2,
                backgroundColor: isFinished ? '#ECFDF5' : 'rgba(14, 165, 233, 0.08)',
                color: isFinished ? '#10B981' : '#0EA5E9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isFinished ? (
                <CheckCircle2 size={18} />
              ) : (
                <Cpu size={18} className={isProcessing ? 'animate-spin' : ''} />
              )}
            </Box>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.9rem' }}>
                {isFinished
                  ? 'Video Processing Complete'
                  : isProcessing
                  ? `Analyzing Frames (${percentage}%)`
                  : 'Ready for Frame Analysis'}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
                Frame-by-frame YOLOv8 object detection & bounding box sync
              </Typography>
            </Box>
          </Box>

          <Chip
            icon={isProcessing ? <Loader2 size={12} className="animate-spin" /> : undefined}
            label={isFinished ? 'PROCESSED' : isProcessing ? 'PROCESSING' : 'READY'}
            size="small"
            sx={{
              fontWeight: 800,
              fontSize: '0.65rem',
              backgroundColor: isFinished ? '#ECFDF5' : isProcessing ? '#FEF3C7' : '#F1F5F9',
              color: isFinished ? '#047857' : isProcessing ? '#B45309' : '#475569',
              border: `1px solid ${isFinished ? '#A7F3D0' : isProcessing ? '#FDE68A' : '#CBD5E1'}`,
            }}
          />
        </Box>

        {/* Progress Bar */}
        <Box sx={{ mb: 1 }}>
          <LinearProgress
            variant="determinate"
            value={percentage}
            sx={{
              height: 8,
              borderRadius: 4,
              backgroundColor: '#E2E8F0',
              '& .MuiLinearProgress-bar': {
                backgroundColor: isFinished ? '#10B981' : '#0EA5E9',
                borderRadius: 4,
              },
            }}
          />
        </Box>

        {/* Frame & Speed Stats */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 600, color: 'text.secondary' }}>
            Frame: {currentFrame} / {totalFrames}
          </Typography>
          <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 600, color: 'text.secondary' }}>
            Speed: 30 FPS | Latency: 3.8ms/frame
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default VideoProcessingProgress;
