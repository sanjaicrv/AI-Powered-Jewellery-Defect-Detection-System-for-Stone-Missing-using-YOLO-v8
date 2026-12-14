import React from 'react';
import { Box, Card, CardContent, Typography, Button } from '@mui/material';
import { Image, Video, Radio, ArrowRight, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const QuickActionsBar: React.FC = () => {
  const navigate = useNavigate();

  const actions = [
    {
      id: 'image',
      title: 'Image Detection',
      description: 'Upload & analyze macrographs of gemstone rings, prongs & settings.',
      icon: Image,
      path: '/image',
      color: '#4F46E5',
      badge: 'Macro HD',
    },
    {
      id: 'video',
      title: 'Video Detection',
      description: 'Process 4K video feeds to detect transient stone defects across rotations.',
      icon: Video,
      path: '/video',
      color: '#0EA5E9',
      badge: '4K Frame Sync',
    },
    {
      id: 'live',
      title: 'Live Detection',
      description: 'Real-time webcam stream integration with sub-50ms YOLOv8 HUD overlays.',
      icon: Radio,
      path: '/live',
      color: '#EF4444',
      badge: 'Live Stream',
    },
  ];

  return (
    <Box sx={{ mb: 3.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Sparkles size={18} style={{ color: '#4F46E5' }} />
          <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1.05rem' }}>
            Inspection Workstation Launchers
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
          Select an inspection mode to begin real-time defect analysis
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          gap: 2.5,
        }}
      >
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Card
              key={action.id}
              onClick={() => navigate(action.path)}
              sx={{
                borderRadius: 3,
                border: '1px solid #E2E8F0',
                backgroundColor: 'background.paper',
                cursor: 'pointer',
                transition: 'all 0.2s ease-in-out',
                position: 'relative',
                overflow: 'hidden',
                '&:hover': {
                  borderColor: action.color,
                  boxShadow: `0px 8px 24px -4px ${action.color}20`,
                  transform: 'translateY(-3px)',
                  '& .action-arrow': {
                    transform: 'translateX(4px)',
                    color: action.color,
                  },
                },
              }}
            >
              <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 2.5,
                      backgroundColor: `${action.color}12`,
                      color: action.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={22} />
                  </Box>
                  <Button
                    size="small"
                    endIcon={<ArrowRight size={14} className="action-arrow" style={{ transition: 'transform 0.2s ease' }} />}
                    sx={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: 'text.secondary',
                      textTransform: 'none',
                    }}
                  >
                    Open Mode
                  </Button>
                </Box>

                <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.95rem', mb: 0.5 }}>
                  {action.title}
                </Typography>

                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8rem', lineHeight: 1.5 }}>
                  {action.description}
                </Typography>
              </CardContent>
            </Card>
          );
        })}
      </Box>
    </Box>
  );
};

export default QuickActionsBar;
