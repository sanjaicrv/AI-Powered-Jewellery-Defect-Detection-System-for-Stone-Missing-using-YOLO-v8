import { DetectionItem } from './index';
import { UserProfile, UserRole } from './user';

/**
 * Raw Bounding Box prediction from FastAPI YOLOv8
 */
export interface DetectionResult {
  box: [number, number, number, number]; // [x1, y1, x2, y2]
  confidence: number;
  class_name: string;
  class_id?: number;
}

/**
 * Predict API response from Python FastAPI Endpoint
 */
export interface PredictResponse {
  success: boolean;
  predictions: DetectionResult[];
  processing_time_ms: number;
  timestamp: string;
  model_version?: string;
}

/**
 * Audit History Record from Spring Boot Service
 */
export interface HistoryRecord {
  id: string;
  sku: string;
  itemName: string;
  thumbnail: string;
  defectType: string;
  status: 'PASSED' | 'FLAGGED' | 'REVIEW_NEEDED';
  confidence: number;
  inspector: string;
  timestamp: string;
  inspectionArea: string;
  resolution?: string;
  notes?: string;
}

/**
 * Dashboard Executive Metrics Response from Spring Boot Service
 */
export interface DashboardMetricsData {
  totalInspected: number;
  inspectedGrowthPercentage: number;
  defectRatePercentage: number;
  defectRateTrend: number;
  missingStonesCount: number;
  systemUptimePercentage: number;
  fpsRate: number;
  latencyMs: number;
}

/**
 * Report Filter & Export Configuration
 */
export interface ReportFilterConfig {
  dateRange: 'today' | '7d' | '30d' | 'custom';
  startDate?: string;
  endDate?: string;
  inspectorName?: string;
  defectTypes: string[];
  status: 'all' | 'PASSED' | 'FLAGGED';
  reportType: 'summary' | 'audit_log' | 'executive';
}

/**
 * Auth JWT Login Response
 */
export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: UserProfile;
}
