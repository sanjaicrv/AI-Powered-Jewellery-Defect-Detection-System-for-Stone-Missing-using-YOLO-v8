import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  ButtonGroup,
  Chip,
} from '@mui/material';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';

const MOCK_TREND_DATA = {
  '7D': [
    { date: 'Mon', inspected: 1850, missingStones: 24, prongDefects: 12, scratches: 8 },
    { date: 'Tue', inspected: 2100, missingStones: 18, prongDefects: 14, scratches: 6 },
    { date: 'Wed', inspected: 1950, missingStones: 28, prongDefects: 10, scratches: 9 },
    { date: 'Thu', inspected: 2400, missingStones: 15, prongDefects: 8, scratches: 4 },
    { date: 'Fri', inspected: 2250, missingStones: 22, prongDefects: 16, scratches: 11 },
    { date: 'Sat', inspected: 1700, missingStones: 12, prongDefects: 6, scratches: 3 },
    { date: 'Sun', inspected: 2030, missingStones: 19, prongDefects: 9, scratches: 5 },
  ],
  '30D': [
    { date: 'Week 1', inspected: 12400, missingStones: 142, prongDefects: 68, scratches: 45 },
    { date: 'Week 2', inspected: 14100, missingStones: 128, prongDefects: 54, scratches: 38 },
    { date: 'Week 3', inspected: 13800, missingStones: 156, prongDefects: 72, scratches: 51 },
    { date: 'Week 4', inspected: 15200, missingStones: 110, prongDefects: 48, scratches: 32 },
  ],
  '90D': [
    { date: 'May', inspected: 48200, missingStones: 540, prongDefects: 260, scratches: 180 },
    { date: 'Jun', inspected: 52100, missingStones: 490, prongDefects: 230, scratches: 150 },
    { date: 'Jul', inspected: 55400, missingStones: 420, prongDefects: 190, scratches: 130 },
  ],
};

export const DefectTrendsChart: React.FC = () => {
  const [timeframe, setTimeframe] = useState<'7D' | '30D' | '90D'>('7D');
  const [chartType, setChartType] = useState<'area' | 'bar'>('area');

  const data = MOCK_TREND_DATA[timeframe];

  return (
    <Card
      sx={{
        borderRadius: 3,
        border: '1px solid #E2E8F0',
        boxShadow: '0px 1px 3px 0px rgba(15, 23, 42, 0.05)',
        mb: 3.5,
      }}
    >
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        {/* Header Bar */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2,
            mb: 3,
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1.05rem' }}>
                Defect Occurrence Trends
              </Typography>
              <Chip
                icon={<TrendingUp size={12} style={{ color: '#047857' }} />}
                label="-14.2% Defect Reduction"
                size="small"
                sx={{
                  height: 22,
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  backgroundColor: '#ECFDF5',
                  color: '#047857',
                  border: '1px solid #A7F3D0',
                }}
              />
            </Box>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8rem', mt: 0.2 }}>
              Defect breakdown by category (Missing Stones, Prong Damage & Surface Scratches)
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            {/* Chart Type Toggle */}
            <ButtonGroup size="small" variant="outlined">
              <Button
                variant={chartType === 'area' ? 'contained' : 'outlined'}
                onClick={() => setChartType('area')}
                sx={{ fontSize: '0.75rem', fontWeight: 600 }}
              >
                Area
              </Button>
              <Button
                variant={chartType === 'bar' ? 'contained' : 'outlined'}
                onClick={() => setChartType('bar')}
                sx={{ fontSize: '0.75rem', fontWeight: 600 }}
              >
                Bar
              </Button>
            </ButtonGroup>

            {/* Timeframe Selector */}
            <ButtonGroup size="small" color="primary">
              {(['7D', '30D', '90D'] as const).map((t) => (
                <Button
                  key={t}
                  variant={timeframe === t ? 'contained' : 'outlined'}
                  onClick={() => setTimeframe(t)}
                  sx={{ fontSize: '0.75rem', fontWeight: 600 }}
                >
                  {t}
                </Button>
              ))}
            </ButtonGroup>
          </Box>
        </Box>

        {/* Chart Viewport */}
        <Box sx={{ width: '100%', height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'area' ? (
              <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorMissing" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorProng" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorScratch" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="date" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    boxShadow: '0px 4px 12px rgba(15, 23, 42, 0.1)',
                    fontSize: '12px',
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="missingStones"
                  name="Missing Stones"
                  stroke="#EF4444"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorMissing)"
                />
                <Area
                  type="monotone"
                  dataKey="prongDefects"
                  name="Prong Defects"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorProng)"
                />
                <Area
                  type="monotone"
                  dataKey="scratches"
                  name="Surface Scratches"
                  stroke="#6366F1"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorScratch)"
                />
              </AreaChart>
            ) : (
              <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="date" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    boxShadow: '0px 4px 12px rgba(15, 23, 42, 0.1)',
                    fontSize: '12px',
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
                <Bar dataKey="missingStones" name="Missing Stones" fill="#EF4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="prongDefects" name="Prong Defects" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="scratches" name="Surface Scratches" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
};

export default DefectTrendsChart;
