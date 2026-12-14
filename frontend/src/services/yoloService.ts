import axios from 'axios';
import { DetectionItem, InferenceConfig } from '../types';

export interface YoloRawPrediction {
  box: [number, number, number, number]; // [x1, y1, x2, y2]
  class_id: number;
  class_name: string;
  confidence: number;
}

export interface YoloFastApiResponse {
  predictions: YoloRawPrediction[];
  processing_time_ms: number;
  model_version?: string;
}

export const yoloService = {
  /**
   * Sends a image Blob / File to FastAPI YOLOv8 prediction endpoint.
   */
  async predictFrame(
    imageBlob: Blob,
    config: InferenceConfig
  ): Promise<{ detections: DetectionItem[]; latencyMs: number }> {
    const startTime = performance.now();
    const formData = new FormData();
    formData.append('file', imageBlob, 'frame.jpg');

    try {
      const response = await axios.post<YoloFastApiResponse>(
        config.endpointUrl,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 3000, // 3s timeout for fast response
        }
      );

      const endTime = performance.now();
      const latencyMs = Math.round(response.data.processing_time_ms || (endTime - startTime));

      const rawPredictions = response.data.predictions || [];
      const detections: DetectionItem[] = rawPredictions
        .filter((pred) => pred.confidence * 100 >= config.confidenceThreshold)
        .map((pred, idx) => {
          const [x1, y1, x2, y2] = pred.box;
          const isMissingStone = pred.class_name.toLowerCase().includes('missing');

          return {
            id: `det_${Date.now()}_${idx}`,
            className: pred.class_name,
            defectType: isMissingStone ? 'missing_stone' : 'scratch',
            confidence: pred.confidence,
            bbox: {
              x: x1,
              y: y1,
              width: x2 - x1,
              height: y2 - y1,
            },
            timestamp: new Date().toLocaleTimeString('en-US', {
              hour12: false,
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }),
            status: isMissingStone ? 'FLAGGED' : 'REVIEW_NEEDED',
            severity: isMissingStone ? 'HIGH' : 'MEDIUM',
            inspectionArea: 'Prong Setting #' + (idx + 1),
          };
        });

      return { detections, latencyMs };
    } catch (error) {
      console.warn('FastAPI YOLO Endpoint unreachable or failed, falling back to response handler', error);
      throw error;
    }
  },
};
