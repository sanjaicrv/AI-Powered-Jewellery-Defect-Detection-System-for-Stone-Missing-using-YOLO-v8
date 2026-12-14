import React from 'react';
import { Box, Typography, Avatar, Button, Divider, Card, CardContent } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { Settings, LogOut } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';

export const ProfilePage: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <Box>
      <PageHeader
        title="My Profile"
        description="View your account details and manage workspace preferences."
      />

      <Card sx={{ borderRadius: 3, border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(15,23,42,0.05)', maxWidth: 600 }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
            <Avatar
              src={user?.avatarUrl}
              alt={user?.name}
              sx={{ width: 72, height: 72, border: '2px solid #E5E7EB' }}
            />
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary' }}>
                {user?.name || 'Inspector'}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                {user?.role} · {user?.department}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                {user?.email}
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ mb: 3 }} />

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {[
              { label: 'Full Name', value: user?.name },
              { label: 'Email', value: user?.email },
              { label: 'Role', value: user?.role },
              { label: 'Department', value: user?.department },
              { label: 'Organisation', value: user?.companyName },
            ].map(({ label, value }) => (
              <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid #F1F5F9' }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                  {label}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {value || '—'}
                </Typography>
              </Box>
            ))}
          </Box>

          <Box sx={{ display: 'flex', gap: 2, mt: 4 }}>
            <Button
              component={Link}
              to="/settings"
              variant="outlined"
              startIcon={<Settings size={16} />}
              sx={{ borderRadius: 2.5, fontWeight: 600 }}
            >
              Edit in Settings
            </Button>
            <Button
              onClick={logout}
              variant="outlined"
              color="error"
              startIcon={<LogOut size={16} />}
              sx={{ borderRadius: 2.5, fontWeight: 600 }}
            >
              Sign Out
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ProfilePage;
