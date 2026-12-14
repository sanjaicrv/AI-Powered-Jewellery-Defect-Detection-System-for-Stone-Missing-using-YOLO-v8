import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent, Typography, Box, IconButton, Tooltip, Chip } from '@mui/material';
import { Play, Pause, SkipBack, SkipForward, RefreshCw, Radio } from 'lucide-react';
import { drawDetectionOverlay } from '../../utils/canvasDrawer';
import { generateMockDetections } from '../../utils/mockEngine';
import { DetectionItem } from '../../types';

interface VideoPlayerWithOverlayProps {
  videoUrl: string;
  videoName: string;
  confidenceThreshold: number;
  showBoxes: boolean;
  showLabels: boolean;
  playbackSpeed: number;
  onFrameUpdate?: (currentFrame: number, totalFrames: number, isProcessing: boolean) => void;
}

export const VideoPlayerWithOverlay: React.FC<VideoPlayerWithOverlayProps> = ({
  videoUrl,
  videoName,
  confidenceThreshold,
  showBoxes,
  showLabels,
  playbackSpeed,
  onFrameUpdate,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentFrame, setCurrentFrame] = useState<number>(1);
  const totalFrames = 300; // Simulated 10 sec @ 30fps

  // Sync video playback speed
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  // Handle Playback & Canvas Animation Sync Loop
  useEffect(() => {
    let animId: number;

    const renderLoop = () => {
      if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        if (ctx) {
          const width = canvas.width;
          const height = canvas.height;

          // Calculate current frame based on video time
          const frameNum = Math.max(1, Math.min(300, Math.floor((video.currentTime / (video.duration || 10)) * totalFrames)));
          setCurrentFrame(frameNum);

          if (onFrameUpdate) {
            onFrameUpdate(frameNum, totalFrames, video.currentTime > 0 && !video.paused);
          }

          // Generate dynamic mock bounding boxes for current frame position
          const detections = generateMockDetections(width, height, confidenceThreshold);
          drawDetectionOverlay(ctx, width, height, detections, showBoxes, showLabels);
        }
      }

      animId = requestAnimationFrame(renderLoop);
    };

    animId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animId);
  }, [confidenceThreshold, showBoxes, showLabels, onFrameUpdate]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleRewind = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 2);
    }
  };

  const handleForward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.min(videoRef.current.duration || 10, videoRef.current.currentTime + 2);
    }
  };

  return (
    <Card
      sx={{
        borderRadius: 3,
        border: '1px solid #E2E8F0',
        boxShadow: '0px 1px 3px 0px rgba(15, 23, 42, 0.05)',
        mb: 3,
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1.05rem' }}>
              4K Video Detection Viewport — {videoName}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>
              Sub-50ms synchronized bounding box HUD canvas overlay
            </Typography>
          </Box>
          <Chip label="LIVE HUD RENDER" size="small" sx={{ height: 22, fontSize: '0.7rem', fontWeight: 800, backgroundColor: 'rgba(14, 165, 233, 0.1)', color: '#0EA5E9' }} />
        </Box>

        {/* Video Canvas Container Viewport */}
        <Box
          ref={containerRef}
          sx={{
            position: 'relative',
            width: '100%',
            height: 450,
            borderRadius: 2.5,
            overflow: 'hidden',
            backgroundColor: '#0F172A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid #1E293B',
          }}
        >
          <video
            ref={videoRef}
            src={videoUrl}
            loop
            muted
            playsInline
            style={{ width: '100%', height: '100%', objectFit: 'contain', position: 'absolute', top: 0, left: 0 }}
          />

          <canvas
            ref={canvasRef}
            width={containerRef.current?.clientWidth || 700}
            height={450}
            style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
          />
        </Box>

        {/* Video Player Custom Controls Bar */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mt: 2,
            px: 2,
            py: 1,
            backgroundColor: 'neutral.100',
            borderRadius: 2,
            border: '1px solid #E2E8F0',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Tooltip title="Skip Back 2s">
              <IconButton size="small" onClick={handleRewind}>
                <SkipBack size={18} />
              </IconButton>
            </Tooltip>

            <Tooltip title={isPlaying ? 'Pause' : 'Play'}>
              <IconButton
                size="medium"
                onClick={togglePlay}
                sx={{
                  backgroundColor: 'primary.main',
                  color: '#FFFFFF',
                  '&:hover': { backgroundColor: 'primary.dark' },
                }}
              >
                {isPlaying ? <Pause size={20} /> : <Play size={20} />}
              </IconButton>
            </Tooltip>

            <Tooltip title="Skip Forward 2s">
              <IconButton size="small" onClick={handleForward}>
                <SkipForward size={18} />
              </IconButton>
            </Tooltip>
          </Box>

          <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 700, color: 'text.secondary' }}>
            Frame {currentFrame} / {totalFrames}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default VideoPlayerWithOverlay;
