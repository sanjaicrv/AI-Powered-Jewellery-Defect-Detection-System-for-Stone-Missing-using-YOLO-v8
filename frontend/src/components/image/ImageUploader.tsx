import React, { useRef } from 'react';
import { Card, CardContent, Typography, Box, Button, Chip } from '@mui/material';
import { UploadCloud, Image as ImageIcon, Sparkles } from 'lucide-react';

export interface SampleImage {
  id: string;
  name: string;
  url: string;
  description: string;
}

export const SAMPLE_IMAGES: SampleImage[] = [
  {
    id: 'ring-1',
    name: 'Solitaire Ring 18K',
    url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=800',
    description: 'Diamond solitaire with missing accent stone & prong wear',
  },
  {
    id: 'bracelet-1',
    name: 'Pavé Tennis Bracelet',
    url: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=800',
    description: 'Multi-gem setting with 2 missing sapphires',
  },
  {
    id: 'emerald-1',
    name: 'Emerald Halo Ring',
    url: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&q=80&w=800',
    description: 'Bezel setting with deformed prong edge',
  },
];

interface ImageUploaderProps {
  onImageSelect: (url: string, name: string) => void;
  selectedImageUrl?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, selectedImageUrl }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onImageSelect(url, file.name);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onImageSelect(url, file.name);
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
          Select or Upload Macrograph Image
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
            accept="image/png, image/jpeg, image/webp"
            style={{ display: 'none' }}
          />

          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              backgroundColor: 'rgba(79, 70, 229, 0.08)',
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 1.5,
            }}
          >
            <UploadCloud size={24} />
          </Box>

          <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
            Drag and drop high-resolution image here, or{' '}
            <Typography component="span" sx={{ color: 'primary.main', textDecoration: 'underline' }}>
              browse files
            </Typography>
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Supports PNG, JPG, or WEBP macrographs (up to 25MB)
          </Typography>
        </Box>

        {/* Sample Images Quick Switcher */}
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <Sparkles size={14} style={{ color: '#4F46E5' }} />
            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Or Test With Preset Inspection Samples:
            </Typography>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1.5 }}>
            {SAMPLE_IMAGES.map((sample) => {
              const isSelected = selectedImageUrl === sample.url;
              return (
                <Box
                  key={sample.id}
                  onClick={() => onImageSelect(sample.url, sample.name)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    p: 1.2,
                    borderRadius: 2,
                    border: `1px solid ${isSelected ? '#4F46E5' : '#E2E8F0'}`,
                    backgroundColor: isSelected ? 'rgba(79, 70, 229, 0.06)' : 'background.paper',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    '&:hover': {
                      borderColor: 'primary.main',
                    },
                  }}
                >
                  <Box
                    component="img"
                    src={sample.url}
                    alt={sample.name}
                    sx={{ width: 44, height: 44, borderRadius: 1.5, objectFit: 'cover' }}
                  />
                  <Box sx={{ overflow: 'hidden' }}>
                    <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.8rem', color: 'text.primary', lineHeight: 1.2 }}>
                      {sample.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem', display: 'block', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {sample.description}
                    </Typography>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ImageUploader;
