import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Box, Typography, Button } from '@mui/material';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
  }

  public handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'background.default',
            p: 3,
          }}
        >
          <Box
            sx={{
              maxWidth: 480,
              width: '100%',
              backgroundColor: 'background.paper',
              borderRadius: '24px',
              p: 4,
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: '0 8px 32px rgba(15, 23, 42, 0.08)',
              textAlign: 'center',
            }}
          >
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '18px',
                backgroundColor: '#FEF2F2',
                color: '#EF4444',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 2.5,
              }}
            >
              <AlertTriangle size={28} />
            </Box>

            <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary', mb: 1 }}>
              Something went wrong
            </Typography>

            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3, lineHeight: 1.6 }}>
              An unexpected application error occurred. Click reload to refresh the session.
            </Typography>

            <Button
              variant="contained"
              startIcon={<RotateCcw size={16} />}
              onClick={this.handleReload}
              sx={{
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #4F46E5 0%, #2563EB 100%)',
                fontWeight: 700,
                textTransform: 'none',
                px: 3,
                py: 1,
              }}
            >
              Reload Application
            </Button>
          </Box>
        </Box>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
