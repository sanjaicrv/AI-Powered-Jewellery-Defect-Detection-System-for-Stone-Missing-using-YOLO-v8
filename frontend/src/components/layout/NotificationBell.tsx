import React, { useState } from 'react';
import {
  IconButton,
  Badge,
  Popover,
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  Divider,
  Button,
} from '@mui/material';
import { Bell, CheckCircle2, AlertTriangle } from 'lucide-react';
import { NotificationItem } from '../../types/theme';

const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'System Calibration Complete',
    message: 'Camera lens #2 auto-calibration completed successfully.',
    timestamp: '10m ago',
    read: false,
    type: 'success',
  },
  {
    id: 'n2',
    title: 'Defect Alert Benchmark',
    message: 'High sensitivity mode enabled for diamond prong inspection.',
    timestamp: '1h ago',
    read: false,
    type: 'info',
  },
];

export const NotificationBell: React.FC = () => {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);

  return (
    <>
      <IconButton
        onClick={handleClick}
        sx={{
          color: 'text.secondary',
          borderRadius: 2,
          '&:hover': { backgroundColor: 'neutral.100', color: 'primary.main' },
        }}
      >
        <Badge badgeContent={2} color="error" variant="dot">
          <Bell size={19} />
        </Badge>
      </IconButton>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        slotProps={{
          paper: {
            sx: {
              width: 320,
              borderRadius: 3,
              mt: 1,
              boxShadow: '0px 10px 38px -10px rgba(22, 23, 24, 0.25)',
              border: '1px solid #E2E8F0',
            },
          },
        }}
      >
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
            Notifications
          </Typography>
          <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 600, cursor: 'pointer' }}>
            Mark all read
          </Typography>
        </Box>
        <Divider />
        <List sx={{ p: 0 }}>
          {MOCK_NOTIFICATIONS.map((item) => (
            <React.Fragment key={item.id}>
              <ListItem
                sx={{
                  py: 1.5,
                  px: 2,
                  backgroundColor: item.read ? 'transparent' : 'rgba(79, 70, 229, 0.03)',
                  '&:hover': { backgroundColor: 'neutral.100' },
                }}
              >
                <Box sx={{ mr: 1.5, color: item.type === 'success' ? 'success.main' : 'info.main' }}>
                  {item.type === 'success' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                </Box>
                <ListItemText
                  primary={item.title}
                  secondary={item.message}
                  slotProps={{
                    primary: { sx: { fontSize: '0.8rem', fontWeight: 600, color: 'text.primary' } },
                    secondary: { sx: { fontSize: '0.75rem', color: 'text.secondary', mt: 0.2 } },
                  }}
                />
              </ListItem>
              <Divider />
            </React.Fragment>
          ))}
        </List>
        <Box sx={{ p: 1, textAlign: 'center' }}>
          <Button size="small" fullWidth sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
            View Notification Center
          </Button>
        </Box>
      </Popover>
    </>
  );
};
