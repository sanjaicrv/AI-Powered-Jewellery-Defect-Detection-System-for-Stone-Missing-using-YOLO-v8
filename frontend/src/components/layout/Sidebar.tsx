import React from 'react';
import {
  Box,
  Typography,
  Tooltip,
  IconButton,
  Chip,
  Drawer,
  useMediaQuery,
  useTheme as useMuiTheme,
} from '@mui/material';
import {
  Gem,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { NAVIGATION_ITEMS, LOGOUT_ITEM } from '../../constants/navigation';
import { APP_CONFIG } from '../../constants/app';
import { useSidebarContext } from '../../contexts/SidebarContext';
import { useAuth } from '../../contexts/AuthContext';

export const Sidebar: React.FC = () => {
  const { collapsed, toggleCollapsed, mobileOpen, setMobileOpen } = useSidebarContext();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useMuiTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleNavClick = (path: string) => {
    navigate(path);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  const handleLogoutClick = () => {
    logout();
    navigate('/login');
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  const sidebarContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justify: 'space-between',
        backgroundColor: 'background.sidebar',
        color: 'text.primary',
        px: collapsed ? 1.5 : 2,
        py: 2.5,
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        width: collapsed ? 72 : 260,
        overflowX: 'hidden',
      }}
    >
      {/* Brand & Toggle Header */}
      <Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            mb: 3,
            px: collapsed ? 0 : 0.5,
          }}
        >
          <Box
            onClick={() => handleNavClick('/dashboard')}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              cursor: 'pointer',
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2.5,
                backgroundColor: 'primary.main',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(79, 70, 229, 0.25)',
                flexShrink: 0,
              }}
            >
              <Gem size={20} />
            </Box>

            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 800,
                    fontSize: '1.05rem',
                    letterSpacing: '-0.02em',
                    color: 'text.primary',
                    lineHeight: 1.1,
                  }}
                >
                  GemsGuard
                  <Typography
                    component="span"
                    sx={{
                      fontWeight: 800,
                      fontSize: '1.05rem',
                      color: 'primary.main',
                      ml: 0.5,
                    }}
                  >
                    AI
                  </Typography>
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    fontSize: '0.65rem',
                    fontWeight: 600,
                    color: 'text.disabled',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    display: 'block',
                  }}
                >
                  Defect Inspector
                </Typography>
              </motion.div>
            )}
          </Box>

          {!isMobile && (
            <IconButton
              onClick={toggleCollapsed}
              size="small"
              sx={{
                color: 'text.secondary',
                border: '1px solid #E2E8F0',
                borderRadius: 2,
                p: 0.6,
                '&:hover': {
                  backgroundColor: 'neutral.100',
                  color: 'primary.main',
                },
              }}
            >
              {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </IconButton>
          )}
        </Box>

        {/* Role Badge */}
        {!collapsed && (
          <Box
            sx={{
              mb: 3,
              px: 1.5,
              py: 1,
              borderRadius: 2,
              backgroundColor: 'neutral.100',
              border: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              gap: 1.2,
            }}
          >
            <ShieldCheck size={16} style={{ color: '#4F46E5' }} />
            <Box sx={{ overflow: 'hidden' }}>
              <Typography
                variant="caption"
                sx={{
                  fontSize: '0.65rem',
                  fontWeight: 600,
                  color: 'text.secondary',
                  textTransform: 'uppercase',
                  display: 'block',
                  lineHeight: 1,
                }}
              >
                Role Workspace
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'text.primary',
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                }}
              >
                {user?.role || APP_CONFIG.defaultUser.role}
              </Typography>
            </Box>
          </Box>
        )}

        {/* Main Navigation Items */}
        <Box component="nav" sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
          {NAVIGATION_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            const buttonContent = (
              <Box
                onClick={() => handleNavClick(item.path)}
                sx={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.8,
                  px: collapsed ? 1.5 : 2,
                  py: 1.2,
                  borderRadius: 2.5,
                  cursor: 'pointer',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  backgroundColor: isActive ? 'rgba(79, 70, 229, 0.08)' : 'transparent',
                  color: isActive ? 'primary.main' : 'text.secondary',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '0.875rem',
                  transition: 'all 0.15s ease-in-out',
                  '&:hover': {
                    backgroundColor: isActive ? 'rgba(79, 70, 229, 0.12)' : 'neutral.100',
                    color: isActive ? 'primary.dark' : 'text.primary',
                  },
                }}
              >
                {/* Active Bar Indicator */}
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: '15%',
                      bottom: '15%',
                      width: '4px',
                      borderRadius: '0 4px 4px 0',
                      backgroundColor: '#4F46E5',
                    }}
                  />
                )}

                <Icon size={20} style={{ flexShrink: 0, color: isActive ? '#4F46E5' : 'inherit' }} />

                {!collapsed && (
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      overflow: 'hidden',
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: isActive ? 600 : 500,
                        fontSize: '0.875rem',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {item.label}
                    </Typography>

                    {item.badge && (
                      <Chip
                        label={item.badge}
                        size="small"
                        sx={{
                          height: 18,
                          fontSize: '0.65rem',
                          fontWeight: 700,
                          backgroundColor: '#EF4444',
                          color: '#FFFFFF',
                          px: 0.5,
                        }}
                      />
                    )}
                  </Box>
                )}
              </Box>
            );

            return collapsed ? (
              <Tooltip key={item.id} title={item.label} placement="right" arrow>
                {buttonContent}
              </Tooltip>
            ) : (
              <React.Fragment key={item.id}>{buttonContent}</React.Fragment>
            );
          })}
        </Box>
      </Box>

      {/* Logout Navigation Item */}
      <Box sx={{ pt: 2, borderTop: '1px solid', borderColor: 'border.default' }}>
        {collapsed ? (
          <Tooltip title="Logout" placement="right" arrow>
            <Box
              onClick={handleLogoutClick}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                px: 1.5,
                py: 1.2,
                borderRadius: 2.5,
                cursor: 'pointer',
                color: 'error.main',
                '&:hover': { backgroundColor: 'error.light', color: 'error.dark' },
              }}
            >
              <LOGOUT_ITEM.icon size={20} />
            </Box>
          </Tooltip>
        ) : (
          <Box
            onClick={handleLogoutClick}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.8,
              px: 2,
              py: 1.2,
              borderRadius: 2.5,
              cursor: 'pointer',
              color: 'error.main',
              fontWeight: 600,
              fontSize: '0.875rem',
              transition: 'all 0.15s ease-in-out',
              '&:hover': {
                backgroundColor: 'rgba(239, 68, 68, 0.08)',
                color: '#DC2626',
              },
            }}
          >
            <LOGOUT_ITEM.icon size={20} />
            <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.875rem' }}>
              Logout
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: 260, boxSizing: 'border-box' },
        }}
      >
        {sidebarContent}
      </Drawer>
    );
  }

  return (
    <Box
      component="aside"
      sx={{
        height: '100vh',
        position: 'sticky',
        top: 0,
        zIndex: (theme) => theme.zIndex.drawer,
        flexShrink: 0,
      }}
    >
      {sidebarContent}
    </Box>
  );
};
