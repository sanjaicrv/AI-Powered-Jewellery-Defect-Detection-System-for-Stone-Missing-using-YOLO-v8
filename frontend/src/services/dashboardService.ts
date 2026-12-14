import apiClient from './apiClient';
import { DashboardMetricsData } from '../types/api';

const MOCK_METRICS: DashboardMetricsData = {
  totalInspected: 14280,
  inspectedGrowthPercentage: 12.4,
  defectRatePercentage: 2.15,
  defectRateTrend: -0.4,
  missingStonesCount: 184,
  systemUptimePercentage: 99.8,
  fpsRate: 29.8,
  latencyMs: 3.8,
};

const MOCK_TRENDS_7D = [
  { date: 'Mon', missingStones: 24, prongDefects: 12, scratches: 8 },
  { date: 'Tue', missingStones: 18, prongDefects: 14, scratches: 6 },
  { date: 'Wed', missingStones: 28, prongDefects: 10, scratches: 9 },
  { date: 'Thu', missingStones: 15, prongDefects: 8, scratches: 4 },
  { date: 'Fri', missingStones: 22, prongDefects: 16, scratches: 11 },
  { date: 'Sat', missingStones: 12, prongDefects: 6, scratches: 3 },
  { date: 'Sun', missingStones: 19, prongDefects: 9, scratches: 5 },
];

export const dashboardService = {
  /**
   * Fetch executive summary dashboard metrics
   */
  async getMetrics(): Promise<DashboardMetricsData> {
    try {
      const response = await apiClient.get('/dashboard/metrics');
      return response.data;
    } catch (error) {
      return MOCK_METRICS;
    }
  },

  /**
   * Fetch defect trend graph time-series data
   */
  async getTrendData(timeframe: '7D' | '30D' | '90D' = '7D'): Promise<any[]> {
    try {
      const response = await apiClient.get(`/dashboard/trends?timeframe=${timeframe}`);
      return response.data;
    } catch (error) {
      return MOCK_TRENDS_7D;
    }
  },
};

export default dashboardService;
