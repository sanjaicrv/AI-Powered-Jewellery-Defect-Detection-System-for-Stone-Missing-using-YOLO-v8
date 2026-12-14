import React from 'react';
import { Breadcrumbs as MuiBreadcrumbs, Link, Typography, Box } from '@mui/material';
import { ChevronRight, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useBreadcrumbs } from '../../hooks/useBreadcrumbs';

export const Breadcrumbs: React.FC = () => {
  const breadcrumbs = useBreadcrumbs();
  const navigate = useNavigate();

  return (
    <MuiBreadcrumbs
      separator={<ChevronRight size={14} style={{ color: '#94A3B8' }} />}
      aria-label="breadcrumb"
      sx={{ display: { xs: 'none', sm: 'flex' } }}
    >
      <Link
        underline="hover"
        sx={{
          display: 'flex',
          alignItems: 'center',
          color: 'text.secondary',
          cursor: 'pointer',
          fontSize: '0.85rem',
          fontWeight: 500,
          '&:hover': { color: 'primary.main' },
        }}
        onClick={() => navigate('/dashboard')}
      >
        <Home size={15} style={{ marginRight: 6 }} />
        GemsGuard
      </Link>

      {breadcrumbs.map((item, index) => {
        const isLast = index === breadcrumbs.length - 1;
        return isLast ? (
          <Typography
            key={item.label}
            sx={{
              fontSize: '0.85rem',
              fontWeight: 600,
              color: 'text.primary',
            }}
          >
            {item.label}
          </Typography>
        ) : (
          <Link
            key={item.label}
            underline="hover"
            sx={{
              fontSize: '0.85rem',
              fontWeight: 500,
              color: 'text.secondary',
              cursor: 'pointer',
              '&:hover': { color: 'primary.main' },
            }}
            onClick={() => item.path && navigate(item.path)}
          >
            {item.label}
          </Link>
        );
      })}
    </MuiBreadcrumbs>
  );
};
