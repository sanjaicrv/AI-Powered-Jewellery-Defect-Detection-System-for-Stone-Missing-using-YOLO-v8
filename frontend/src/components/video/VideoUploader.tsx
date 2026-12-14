import React, { useRef } from 'react';
import { Card, CardContent, Typography, Box, Button } from '@mui/material';
import { UploadCloud, Video as VideoIcon, Sparkles } from 'lucide-react';

export interface SampleVideo {
  id: string;
  name: string;
  url: string;
  description: string;
  duration: string;
}

export const SAMPLE_VIDEOS: SampleVideo[] = [
  {
    id: 'video-1',
    name: 'Turntable Diamond Inspection (360°)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    description: '360-degree rotation of diamond solitaire ring',
    duration: '00:15',
  },
  {
    id: 'video-2',
    name: 'Jewellery Assembly Conveyor QC',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    description: 'Conveyor feed stone verification scan',
    duration: '00:12',
  },
];

interface VideoUploaderProps {
  onVideoSelect: (url: string, name: string) => void;
  selectedVideoUrl?: string;
}

export const VideoUploader: React.FC<VideoUploaderProps> = ({ onVideoSelect, selectedVideoUrl }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onVideoSelect(url, file.name);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onVideoSelect(url, file.name);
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
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 2 }}>
          Select or Upload 4K Inspection Video
        </Typography>

        {/* Drag & Drop Box */}
        <Box
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          sx={{
            border: '2px dashed #CBD5E1',
            borderRadius: 2.5,
            p: 3.5,
            textAlign: 'center',
            backgroundColor: 'background.default',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            '&:hover': {
              borderColor: 'primary.main',
              backgroundColor: 'rgba(79, 70, 229, 0.03)',
            },
            mb: 2.5,
          }}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="video/mp4, video/webm, video/quicktime"
            style={{ display: 'none' }}
          />

          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              backgroundColor: 'rgba(14, 165, 233, 0.08)',
              color: '#0EA5E9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 1.5,
            }}
          >
            <VideoIcon size={24} />
          </Box>

          <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
            Drag and drop 4K video clip here, or{' '}
            <Typography component="span" sx={{ color: 'primary.main', textDecoration: 'underline' }}>
              browse files
            </Typography>
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Supports MP4 or WebM formats (up to 150MB)
          </Typography>
        </Box>

        {/* Sample Videos Switcher */}
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <Sparkles size={14} style={{ color: '#0EA5E9' }} />
            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Or Test With Sample Turntable Video Feeds:
            </Typography>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 1.5 }}>
            {SAMPLE_VIDEOS.map((sample) => {
              const isSelected = selectedVideoUrl === sample.url;
              return (
                <Box
                  key={sample.id}
                  onClick={() => onVideoSelect(sample.url, sample.name)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: 1.5,
                    borderRadius: 2,
                    border: `1px solid ${isSelected ? '#0EA5E9' : '#E2E8F0'}`,
                    backgroundColor: isSelected ? 'rgba(14, 165, 233, 0.06)' : 'background.paper',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    '&:hover': {
                      borderColor: '#0EA5E9',
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <VideoIcon size={20} style={{ color: isSelected ? '#0EA5E9' : '#64748B' }} />
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.825rem', color: 'text.primary' }}>
                        {sample.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                        {sample.description}
                      </Typography>
                    </Box>
                  </Box>

                  <Typography variant="caption" sx={{ fontWeight: 700, fontFamily: 'monospace', color: 'text.secondary' }}>
                    {sample.duration}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default VideoUploader;
