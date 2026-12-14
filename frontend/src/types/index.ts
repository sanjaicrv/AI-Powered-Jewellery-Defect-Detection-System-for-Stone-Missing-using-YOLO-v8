export * from './navigation';
export * from './user';
export * from './theme';
export * from './common';

export type DefectType = 'missing_stone' | 'prong_defect' | 'scratch' | 'crack' | 'discoloration';

export interface BBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DetectionItem {
  id: string;
  timestamp: string;
  defectType: DefectType;
  confidence: number;
  bbox: BBox | [number, number, number, number] | any;
  status: 'passed' | 'failed' | 'warning' | 'FLAGGED' | 'REVIEW_NEEDED' | string;
  imageUrl?: string;
  sku?: string;
  className?: string;
  severity?: string;
  inspectionArea?: string;
}

export interface InferenceConfig {
  confidenceThreshold?: number;
  iouThreshold?: number;
  model?: string;
  enableRealTimeAlerts?: boolean;
  useSimulatedEngine?: boolean;
  endpointUrl?: string;
  showBoundingBoxes?: boolean;
  showConfidenceLabel?: boolean;
  targetFps?: number;
  autoCapture?: boolean;
}

export interface InferenceMetrics {
  fps: number;
  latencyMs: number;
  totalScanned?: number;
  defectsFound?: number;
  totalInspected?: number;
  totalDefectsFound?: number;
  modelOnline?: boolean;
  cameraConnected?: boolean;
  accuracyRate?: number;
  modelName?: string;
  backendEndpoint?: string;
  isSimulated?: boolean;
}
