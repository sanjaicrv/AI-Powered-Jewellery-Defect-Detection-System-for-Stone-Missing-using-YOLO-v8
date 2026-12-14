import React from 'react';
import { Box, Card, CardContent, Typography, Chip } from '@mui/material';
import { Eye, ShieldAlert, CheckCircle2, AlertTriangle, TrendingUp, TrendingDown, Clock } from 'lucide-react';

export const DashboardMetrics: React.FC = () => {
  const metricsData = [
    {
      id: 'total-inspected',
      title: 'Total Inspected',
      value: '14,280',
      change: '+12.4%',
      isPositive: true,
      subtext: 'Continuous automated scans',
      icon: Eye,
      color: '#4F46E5', // Indigo
      bg: 'rgba(79, 70, 229, 0.08)',
    },
    {
      id: 'defect-rate',
      title: 'Defect Rate %',
      value: '2.15%',
      change: '-0.4%',
      isPositive: true, // Lower defect rate is positive
      subtext: 'Target < 3.00% benchmark',
      icon: ShieldAlert,
      color: '#F59E0B', // Amber
      bg: 'rgba(245, 158, 11, 0.08)',
    },
    {
      id: 'missing-stones',
      title: 'Missing Stones Flagged',
      value: '184',
      change: '+2 today',
      isPositive: false,
      subtext: 'Sub-millimeter prong inspection',
      icon: AlertTriangle,
      color: '#EF4444', // Rose/Red
      bg: 'rgba(239, 68, 68, 0.08)',
    },
    {
      id: 'system-uptime',
      title: 'System Uptime',
      value: '99.8%',
      change: 'Operational',
      isPositive: true,
      subtext: 'YOLOv8 Engine online (4ms latency)',
      icon: CheckCircle2,
      color: '#10B981', // Emerald
      bg: 'rgba(16, 185, 129, 0.08)',
    },
  ];

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
        gap: 2.5,
        mb: 3.5,
      }}
    >
      {metricsData.map((metric) => {
        const Icon = metric.icon;
        return (
          <Card
            key={metric.id}
            sx={{
              borderRadius: 3,
              border: '1px solid #E2E8F0',
              boxShadow: '0px 1px 3px 0px rgba(15, 23, 42, 0.05)',
              transition: 'all 0.2s ease-in-out',
              '&:hover': {
                boxShadow: '0px 4px 12px 0px rgba(15, 23, 42, 0.08)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    color: 'text.secondary',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    fontSize: '0.7rem',
                  }}
                >
                  {metric.title}
                </Typography>
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: 2,
                    backgroundColor: metric.bg,
                    color: metric.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={20} />
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, mb: 1 }}>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    color: 'text.primary',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {metric.value}
                </Typography>

                <Chip
                  icon={
                    metric.isPositive ? (
                      <TrendingUp size={12} style={{ color: '#047857' }} />
                    ) : (
                      <TrendingDown size={12} style={{ color: '#B91C1C' }} />
                    )
                  }
                  label={metric.change}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    backgroundColor: metric.isPositive ? '#ECFDF5' : '#FEF2F2',
                    color: metric.isPositive ? '#047857' : '#B91C1C',
                    border: `1px solid ${metric.isPositive ? '#A7F3D0' : '#FECACA'}`,
                    '& .MuiChip-icon': { ml: 0.5, mr: -0.5 },
                  }}
                />
              </Box>

              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem', display: 'block' }}>
                {metric.subtext}
              </Typography>
            </CardContent>
          </Card>
        );
      })}
    </Box>
  );
};

export default DashboardMetrics;
