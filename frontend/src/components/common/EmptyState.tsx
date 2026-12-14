import React, { ReactNode } from 'react';
import { Card, CardContent, Typography, Box, Button } from '@mui/material';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  extraContent?: ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionText,
  onAction,
  extraContent,
}) => {
  return (
    <Card
      sx={{
        borderStyle: 'dashed',
        borderWidth: '2px',
        borderColor: 'divider',
        backgroundColor: 'background.paper',
        borderRadius: 3,
        py: 6,
        px: 3,
        textAlign: 'center',
        boxShadow: 'none',
      }}
    >
      <CardContent sx={{ maxWidth: 520, mx: 'auto', p: '0 !important' }}>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            backgroundColor: 'rgba(79, 70, 229, 0.08)',
            color: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mx: 'auto',
            mb: 2.5,
          }}
        >
          <Icon size={28} />
        </Box>

        <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary', mb: 1 }}>
          {title}
        </Typography>

        <Typography variant="body2" sx={{ color: 'text.secondary', mb: actionText ? 3 : 0, lineHeight: 1.6 }}>
          {description}
        </Typography>

        {extraContent && <Box sx={{ mt: 3, mb: actionText ? 3 : 0 }}>{extraContent}</Box>}

        {actionText && (
          <Button variant="contained" color="primary" onClick={onAction} size="medium">
            {actionText}
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
