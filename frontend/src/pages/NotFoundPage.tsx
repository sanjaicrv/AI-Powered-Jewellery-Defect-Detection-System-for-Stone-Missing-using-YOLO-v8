import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { AlertCircle, Home, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        px: 2,
      }}
    >
      <Box
        sx={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          backgroundColor: '#FEE2E2',
          color: '#EF4444',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 2.5,
        }}
      >
        <AlertCircle size={32} />
      </Box>

      <Typography
        variant="h1"
        sx={{
          fontSize: { xs: '3rem', sm: '4.5rem' },
          fontWeight: 900,
          color: 'text.primary',
          letterSpacing: '-0.03em',
          lineHeight: 1,
          mb: 1,
        }}
      >
        404
      </Typography>

      <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
        Module Route Not Found
      </Typography>

      <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 460, mb: 4 }}>
        The requested inspection workstation path does not exist or has been relocated within the system hierarchy.
      </Typography>

      <Box sx={{ display: 'flex', gap: 2 }}>
        <Button
          variant="outlined"
          startIcon={<ArrowLeft size={16} />}
          onClick={() => navigate(-1)}
          sx={{ borderRadius: 2.5, px: 2.5 }}
        >
          Go Back
        </Button>
        <Button
          variant="contained"
          startIcon={<Home size={16} />}
          onClick={() => navigate('/dashboard')}
          sx={{ borderRadius: 2.5, px: 2.5 }}
        >
          Return to Dashboard
        </Button>
      </Box>
    </Box>
  );
};

export default NotFoundPage;
