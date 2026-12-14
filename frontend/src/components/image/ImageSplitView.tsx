import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent, Typography, Box, ToggleButton, ToggleButtonGroup, Chip } from '@mui/material';
import { Split, Eye, ShieldAlert } from 'lucide-react';
import { drawDetectionOverlay } from '../../utils/canvasDrawer';
import { generateMockDetections } from '../../utils/mockEngine';
import { DetectionItem } from '../../types';

interface ImageSplitViewProps {
  imageUrl: string;
  imageName: string;
  confidenceThreshold: number;
  showBoxes: boolean;
  showLabels: boolean;
  onDetectionsChange?: (count: number) => void;
}

export const ImageSplitView: React.FC<ImageSplitViewProps> = ({
  imageUrl,
  imageName,
  confidenceThreshold,
  showBoxes,
  showLabels,
  onDetectionsChange,
}) => {
  const [viewMode, setViewMode] = useState<'processed' | 'split' | 'original'>('processed');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [detections, setDetections] = useState<DetectionItem[]>([]);

  useEffect(() => {
    // Generate simulated defect detections scaled to viewport
    const width = containerRef.current?.clientWidth || 700;
    const height = 450;
    const items = generateMockDetections(width, height, confidenceThreshold);
    setDetections(items);
    if (onDetectionsChange) {
      onDetectionsChange(items.length);
    }
  }, [imageUrl, confidenceThreshold]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    drawDetectionOverlay(ctx, width, height, detections, showBoxes, showLabels);
  }, [detections, showBoxes, showLabels, viewMode]);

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
        {/* Header Bar */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1.5 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1.05rem' }}>
              Optical Inspection Canvas — {imageName}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>
              Side-by-side split comparison with simulated YOLOv8 bounding box overlay
            </Typography>
          </Box>

          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(_, newMode) => newMode && setViewMode(newMode)}
            size="small"
            color="primary"
          >
            <ToggleButton value="processed" sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
              Processed HUD
            </ToggleButton>
            <ToggleButton value="split" sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
              Split Comparison
            </ToggleButton>
            <ToggleButton value="original" sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
              Original Image
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {/* Viewport Display Area */}
        <Box
          ref={containerRef}
          sx={{
            position: 'relative',
            width: '100%',
            height: 450,
            borderRadius: 2.5,
            overflow: 'hidden',
            backgroundColor: '#0F172A', // Dark cybernetic canvas backdrop
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid #1E293B',
          }}
        >
          {viewMode === 'original' && (
            <Box
              component="img"
              src={imageUrl}
              alt="Original"
              sx={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          )}

          {viewMode === 'processed' && (
            <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
              <Box
                component="img"
                src={imageUrl}
                alt="Processed Base"
                sx={{ width: '100%', height: '100%', objectFit: 'contain', position: 'absolute', top: 0, left: 0 }}
              />
              <canvas
                ref={canvasRef}
                width={containerRef.current?.clientWidth || 700}
                height={450}
                style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
              />
            </Box>
          )}

          {viewMode === 'split' && (
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', width: '100%', height: '100%', gap: '2px', backgroundColor: '#334155' }}>
              {/* Left Pane: Original */}
              <Box sx={{ position: 'relative', height: '100%', backgroundColor: '#0F172A' }}>
                <Box
                  component="img"
                  src={imageUrl}
                  alt="Original"
                  sx={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
                <Chip
                  label="Original Image"
                  size="small"
                  sx={{ position: 'absolute', top: 12, left: 12, backgroundColor: 'rgba(0,0,0,0.75)', color: '#FFFFFF', fontWeight: 600 }}
                />
              </Box>

              {/* Right Pane: Processed */}
              <Box sx={{ position: 'relative', height: '100%', backgroundColor: '#0F172A' }}>
                <Box
                  component="img"
                  src={imageUrl}
                  alt="Processed"
                  sx={{ width: '100%', height: '100%', objectFit: 'contain', position: 'absolute', top: 0, left: 0 }}
                />
                <canvas
                  ref={canvasRef}
                  width={(containerRef.current?.clientWidth || 700) / 2}
                  height={450}
                  style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
                />
                <Chip
                  label="YOLOv8 Detection Overlay"
                  size="small"
                  sx={{ position: 'absolute', top: 12, right: 12, backgroundColor: 'rgba(79, 70, 229, 0.9)', color: '#FFFFFF', fontWeight: 600 }}
                />
              </Box>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default ImageSplitView;
