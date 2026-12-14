import React from 'react';
import { Box, IconButton } from '@mui/material';
import { Menu as MenuIcon } from 'lucide-react';
import { Breadcrumbs } from './Breadcrumbs';
import { SearchBar } from './SearchBar';
import { SystemHealth } from './SystemHealth';
import { NotificationBell } from './NotificationBell';
import { UserMenu } from './UserMenu';
import { useSidebarContext } from '../../contexts/SidebarContext';

export const Topbar: React.FC = () => {
  const { toggleMobileOpen } = useSidebarContext();

  return (
    <Box
      component="header"
      sx={{
        height: 64,
        position: 'sticky',
        top: 0,
        zIndex: (theme) => theme.zIndex.drawer + 1,
        backgroundColor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'border.default',
        px: { xs: 2, sm: 3 },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        transition: 'all 0.2s ease-in-out',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <IconButton
          onClick={toggleMobileOpen}
          edge="start"
          sx={{
            display: { md: 'none' },
            color: 'text.secondary',
            p: 1,
            borderRadius: 2,
            '&:hover': { backgroundColor: 'neutral.100' },
          }}
        >
          <MenuIcon size={20} />
        </IconButton>

        <Breadcrumbs />
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>

        <SystemHealth />

        <UserMenu />
      </Box>
    </Box>
  );
};
