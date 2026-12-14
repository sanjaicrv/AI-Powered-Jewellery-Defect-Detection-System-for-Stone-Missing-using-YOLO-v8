import React, { useState } from 'react';
import {
  Avatar,
  Box,
  Typography,
  Menu,
  MenuItem,
  ListItemIcon,
  Divider,
  Chip,
} from '@mui/material';
import { User, Settings, LogOut, ChevronDown, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export const UserMenu: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleClose();
    logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : 'AV';

  return (
    <>
      <Box
        onClick={handleClick}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.2,
          p: 0.5,
          pl: 1,
          borderRadius: 2.5,
          cursor: 'pointer',
          transition: 'all 0.15s ease',
          '&:hover': {
            backgroundColor: 'neutral.100',
          },
        }}
      >
        <Avatar
          sx={{
            width: 34,
            height: 34,
            fontSize: '0.8rem',
            bgcolor: 'primary.main',
            fontWeight: 700,
            color: '#FFFFFF',
            border: '2px solid #FFFFFF',
            boxShadow: '0 0 0 1px #E2E8F0',
          }}
        >
          {initials}
        </Avatar>

        <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'left' }}>
          <Typography variant="subtitle2" sx={{ fontSize: '0.8rem', fontWeight: 700, lineHeight: 1.2 }}>
            Hello, {user?.name || 'Alexander Vance'}
          </Typography>
          <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary', display: 'block' }}>
            {user?.role || 'Inspector'}
          </Typography>
        </Box>

        <ChevronDown size={14} style={{ color: '#94A3B8' }} />
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        slotProps={{
          paper: {
            sx: {
              width: 240,
              borderRadius: 3,
              mt: 1,
              boxShadow: '0px 10px 38px -10px rgba(22, 23, 24, 0.25)',
              border: '1px solid #E2E8F0',
              p: 0.5,
            },
          },
        }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
            {user?.name || 'Alexander Vance'}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
            {user?.email || 'alexander.vance@gemsguard.ai'}
          </Typography>
          <Chip
            icon={<ShieldCheck size={12} style={{ color: '#4F46E5' }} />}
            label={`${user?.role || 'Inspector'} Role`}
            size="small"
            sx={{
              fontSize: '0.65rem',
              fontWeight: 600,
              backgroundColor: 'rgba(79, 70, 229, 0.08)',
              color: 'primary.main',
              height: 22,
            }}
          />
        </Box>

        <Divider sx={{ my: 0.5 }} />

        <MenuItem onClick={() => { handleClose(); navigate('/profile'); }}>
          <ListItemIcon>
            <User size={16} />
          </ListItemIcon>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            Profile Overview
          </Typography>
        </MenuItem>

        <MenuItem onClick={() => { handleClose(); navigate('/settings'); }}>
          <ListItemIcon>
            <Settings size={16} />
          </ListItemIcon>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            System Settings
          </Typography>
        </MenuItem>

        <Divider sx={{ my: 0.5 }} />

        <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
          <ListItemIcon sx={{ color: 'error.main' }}>
            <LogOut size={16} />
          </ListItemIcon>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            Logout
          </Typography>
        </MenuItem>
      </Menu>
    </>
  );
};

export default UserMenu;
