import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AppLayout } from './AppLayout';
import { LoadingRoute } from '../components/common/LoadingRoute';
import { UserRole } from '../types/user';
import { Box, Typography, Button } from '@mui/material';
import { ShieldAlert } from 'lucide-react';

interface ProtectedLayoutProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedLayout: React.FC<ProtectedLayoutProps> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, isLoading, hasRole } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingRoute />;
  }

  // 1. Unauthenticated -> Redirect to /login with state memory
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. Role-based Route Protection Check
  if (allowedRoles && allowedRoles.length > 0 && !hasRole(allowedRoles)) {
    return (
      <AppLayout>
        <Box
          sx={{
            minHeight: '60vh',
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
              width: 56,
              height: 56,
              borderRadius: '50%',
              backgroundColor: '#FEF2F2',
              color: '#EF4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2,
            }}
          >
            <ShieldAlert size={28} />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary', mb: 1 }}>
            Access Restricted
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 440, mb: 3 }}>
            Your current user role (<strong>{user?.role}</strong>) does not have authorization to view this module. Allowed roles: {allowedRoles.join(', ')}.
          </Typography>
          <Button variant="contained" href="/dashboard">
            Return to Dashboard
          </Button>
        </Box>
      </AppLayout>
    );
  }

  return <AppLayout>{children}</AppLayout>;
};

export default ProtectedLayout;
