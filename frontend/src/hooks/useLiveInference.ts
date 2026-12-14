import { useState, useEffect, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import detectionService from '../services/detectionService';
import { DetectionItem } from '../types';

interface UseLiveInferenceOptions {
  webcamRef: React.RefObject<Webcam | null>;
  isStreaming: boolean;
  confidenceThreshold?: number;
  targetFps?: number;
}

interface UseLiveInferenceReturn {
  detections: DetectionItem[];
  fps: number;
  latencyMs: number;
  isEngineConnected: boolean;
  error: string | null;
}

export const useLiveInference = ({
  webcamRef,
  isStreaming,
  confidenceThreshold = 75,
  targetFps = 30,
}: UseLiveInferenceOptions): UseLiveInferenceReturn => {
  const [detections, setDetections] = useState<DetectionItem[]>([]);
  const [fps, setFps] = useState<number>(29.8);
  const [latencyMs, setLatencyMs] = useState<number>(3.8);
  const [isEngineConnected, setIsEngineConnected] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const isProcessingRef = useRef<boolean>(false);
  const frameTimesRef = useRef<number[]>([]);
  const intervalIdRef = useRef<any>(null);

  const captureAndInferFrame = useCallback(async () => {
    if (!isStreaming || isProcessingRef.current || !webcamRef.current) {
      return;
    }

    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;

    isProcessingRef.current = true;
    const startTime = performance.now();

    try {
      const response = await detectionService.predictLiveFrame(imageSrc, confidenceThreshold);
      const endTime = performance.now();
      const roundTripMs = Math.round(response.processing_time_ms || endTime - startTime);

      setLatencyMs(roundTripMs);
      setIsEngineConnected(true);
      setError(null);

      // Compute rolling FPS average over last 10 frames
      const now = performance.now();
      frameTimesRef.current.push(now);
      if (frameTimesRef.current.length > 10) {
        frameTimesRef.current.shift();
      }

      if (frameTimesRef.current.length > 1) {
        const timeDiffSec = (now - frameTimesRef.current[0]) / 1000;
        const currentFps = Math.min(60, Math.round(((frameTimesRef.current.length - 1) / timeDiffSec) * 10) / 10);
        setFps(currentFps || targetFps);
      }

      const nowTimeStr = new Date().toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      // Map raw API predictions to DetectionItem UI format
      const mappedItems: DetectionItem[] = (response.predictions || []).map((pred, idx) => {
        const [x1, y1, x2, y2] = pred.box;
        const isMissing = pred.class_name.toLowerCase().includes('missing');

        return {
          id: `live_det_${Date.now()}_${idx}`,
          className: pred.class_name,
          defectType: isMissing ? 'missing_stone' : 'scratch',
          confidence: pred.confidence,
          bbox: {
            x: x1,
            y: y1,
            width: x2 - x1,
            height: y2 - y1,
          },
          timestamp: nowTimeStr,
          status: isMissing ? 'FLAGGED' : 'REVIEW_NEEDED',
          severity: isMissing ? 'HIGH' : 'MEDIUM',
          inspectionArea: `Prong Setting #${idx + 1}`,
        };
      });

      setDetections(mappedItems);
    } catch (err: any) {
      setIsEngineConnected(false);
      setError(err.message || 'Live inference frame processing error.');
    } finally {
      isProcessingRef.current = false;
    }
  }, [isStreaming, confidenceThreshold, webcamRef, targetFps]);

  useEffect(() => {
    if (isStreaming) {
      const intervalMs = Math.max(16, Math.floor(1000 / targetFps));
      intervalIdRef.current = setInterval(captureAndInferFrame, intervalMs);
    } else {
      if (intervalIdRef.current) clearInterval(intervalIdRef.current);
      setDetections([]);
    }

    return () => {
      if (intervalIdRef.current) clearInterval(intervalIdRef.current);
    };
  }, [isStreaming, captureAndInferFrame, targetFps]);

  return {
    detections,
    fps,
    latencyMs,
    isEngineConnected,
    error,
  };
};

export default useLiveInference;
