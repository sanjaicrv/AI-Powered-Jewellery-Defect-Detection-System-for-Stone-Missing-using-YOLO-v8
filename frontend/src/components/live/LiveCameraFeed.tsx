import React, { useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';
import { Card, CardContent, Typography, Box, Chip } from '@mui/material';
import { Camera, Radio } from 'lucide-react';
import { drawDetectionOverlay } from '../../utils/canvasDrawer';
import { generateMockDetections } from '../../utils/mockEngine';
import { DetectionItem } from '../../types';

interface LiveCameraFeedProps {
  isStreaming: boolean;
  confidenceThreshold: number;
  showBoxes: boolean;
  showLabels: boolean;
  onDetectionsUpdate?: (detections: DetectionItem[]) => void;
}

export const LiveCameraFeed: React.FC<LiveCameraFeedProps> = ({
  isStreaming,
  confidenceThreshold,
  showBoxes,
  showLabels,
  onDetectionsUpdate,
}) => {
  const webcamRef = useRef<Webcam | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [hasCameraAccess, setHasCameraAccess] = useState<boolean>(true);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Real-time animation frame render loop for bounding box HUD overlays
  useEffect(() => {
    let animId: number;

    const renderLoop = () => {
      if (isStreaming && canvasRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        if (ctx) {
          const width = canvas.width;
          const height = canvas.height;

          // Generate simulated real-time defect detections
          const detections = generateMockDetections(width, height, confidenceThreshold);
          drawDetectionOverlay(ctx, width, height, detections, showBoxes, showLabels);

          if (onDetectionsUpdate) {
            onDetectionsUpdate(detections);
          }
        }
      }

      animId = requestAnimationFrame(renderLoop);
    };

    animId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animId);
  }, [isStreaming, confidenceThreshold, showBoxes, showLabels, onDetectionsUpdate]);

  const videoConstraints = {
    width: 1280,
    height: 720,
    facingMode: 'environment',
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
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
            <Radio size={20} style={{ color: isStreaming ? '#EF4444' : '#64748B' }} className={isStreaming ? 'animate-pulse' : ''} />
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1.05rem' }}>
              Optical Camera Stream — Workstation #01
            </Typography>
          </Box>

          <Chip
            label={isStreaming ? 'STREAM ACTIVE' : 'STREAM STOPPED'}
            size="small"
            sx={{
              fontWeight: 800,
              fontSize: '0.65rem',
              backgroundColor: isStreaming ? '#FEF2F2' : '#F1F5F9',
              color: isStreaming ? '#EF4444' : '#64748B',
              border: `1px solid ${isStreaming ? '#FECACA' : '#E2E8F0'}`,
            }}
          />
        </Box>

        {/* Camera Viewport Canvas */}
        <Box
          ref={containerRef}
          sx={{
            position: 'relative',
            width: '100%',
            height: 480,
            borderRadius: 2.5,
            overflow: 'hidden',
            backgroundColor: '#0F172A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid #1E293B',
          }}
        >
          {isStreaming ? (
            <>
              {/* Hardware Webcam Component with automatic permission prompt */}
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                videoConstraints={videoConstraints}
                onUserMedia={() => setHasCameraAccess(true)}
                onUserMediaError={(err) => {
                  console.warn('Webcam hardware unavailable, falling back to simulated optical feed:', err);
                  setHasCameraAccess(false);
                  setCameraError('Webcam hardware not detected. Active simulated optical inspection stream enabled.');
                }}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                }}
              />

              {/* Fallback Optical Inspection Feed if physical webcam is not attached */}
              {!hasCameraAccess && (
                <Box
                  component="img"
                  src="https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=1280"
                  alt="Simulated Stream"
                  sx={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: 0, left: 0 }}
                />
              )}

              {/* Real-time Bounding Box HUD Canvas Layer */}
              <canvas
                ref={canvasRef}
                width={containerRef.current?.clientWidth || 720}
                height={480}
                style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
              />
            </>
          ) : (
            /* Stream Offline Placeholder */
            <Box sx={{ textAlign: 'center', p: 4, maxWidth: 400 }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  color: '#94A3B8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <Camera size={28} />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#F8FAFC', mb: 0.5 }}>
                Camera Stream Offline
              </Typography>
              <Typography variant="body2" sx={{ color: '#94A3B8', fontSize: '0.825rem' }}>
                Click "Start Camera Stream" in the control panel to initiate real-time YOLOv8 optical defect inspection.
              </Typography>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default LiveCameraFeed;
