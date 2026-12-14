import React from 'react';
import { Chip } from '@mui/material';
import { StatusType } from '../../types/common';

interface StatusBadgeProps {
  label: string;
  type?: StatusType;
  dot?: boolean;
  size?: 'small' | 'medium';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  type = 'neutral',
  dot = true,
  size = 'small',
}) => {
  const getColors = () => {
    switch (type) {
      case 'success':
        return { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0', dot: '#10B981' };
      case 'warning':
        return { bg: '#FFFBEB', text: '#B45309', border: '#FDE68A', dot: '#F59E0B' };
      case 'error':
        return { bg: '#FEF2F2', text: '#B91C1C', border: '#FECACA', dot: '#EF4444' };
      case 'info':
        return { bg: '#F0F9FF', text: '#0369A1', border: '#BAE6FD', dot: '#0EA5E9' };
      default:
        return { bg: '#F8FAFC', text: '#475569', border: '#E2E8F0', dot: '#94A3B8' };
    }
  };

  const colors = getColors();

  return (
    <Chip
      size={size}
      label={
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {dot && (
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: colors.dot,
              }}
            />
          )}
          <span>{label}</span>
        </div>
      }
      sx={{
        backgroundColor: colors.bg,
        color: colors.text,
        border: `1px solid ${colors.border}`,
        fontWeight: 600,
        fontSize: '0.75rem',
      }}
    />
  );
};
