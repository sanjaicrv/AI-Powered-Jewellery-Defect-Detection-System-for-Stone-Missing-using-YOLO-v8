import { useEffect, useRef } from 'react';
import { useDetection } from '../context/DetectionContext';
import { yoloService } from '../services/yoloService';
import { drawDetectionOverlay } from '../utils/canvasDrawer';
import { generateMockDetections } from '../utils/mockEngine';

export const useYoloInference = (
  videoRef: React.RefObject<HTMLVideoElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  isStreaming: boolean
) => {
  const { config, updateMetrics, setActiveDetections, addDetectionsToHistory } = useDetection();
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const isProcessingFrameRef = useRef(false);

  useEffect(() => {
    let animFrameId: number;

    const runInferenceLoop = async () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (!video || !canvas) {
        animFrameId = requestAnimationFrame(runInferenceLoop);
        return;
      }

      // Match canvas dimensions to video render size
      if (video.videoWidth && video.videoHeight) {
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }
      }

      const now = performance.now();
      frameCountRef.current += 1;

      // Calculate FPS every 1000ms
      if (now - lastTimeRef.current >= 1000) {
        const currentFps = Math.round((frameCountRef.current * 1000) / (now - lastTimeRef.current));
        updateMetrics({
          fps: currentFps,
          cameraConnected: isStreaming,
        });
        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }

      const ctx = canvas.getContext('2d');
      if (ctx && canvas.width > 0 && canvas.height > 0) {
        // Continuous Detection Dispatch
        if (!isProcessingFrameRef.current) {
          isProcessingFrameRef.current = true;

          try {
            if (config.useSimulatedEngine) {
              // Simulated Engine (No network delay, pure client visual test)
              const simDetections = generateMockDetections(
                canvas.width,
                canvas.height,
                config.confidenceThreshold
              );

              setActiveDetections(simDetections);
              addDetectionsToHistory(simDetections);
              drawDetectionOverlay(
                ctx,
                canvas.width,
                canvas.height,
                simDetections,
                config.showBoundingBoxes,
                config.showConfidenceLabel
              );

              updateMetrics({ latencyMs: Math.floor(10 + Math.random() * 8) });
            } else {
              // FastAPI Endpoint Dispatch
              const startT = performance.now();
              const offscreenCanvas = document.createElement('canvas');
              offscreenCanvas.width = video.videoWidth;
              offscreenCanvas.height = video.videoHeight;
              const offCtx = offscreenCanvas.getContext('2d');
              if (offCtx) {
                offCtx.drawImage(video, 0, 0);
                offscreenCanvas.toBlob(async (blob) => {
                  if (blob) {
                    try {
                      const { detections, latencyMs } = await yoloService.predictFrame(blob, config);
                      const endT = performance.now();
                      setActiveDetections(detections);
                      addDetectionsToHistory(detections);
                      drawDetectionOverlay(
                        ctx,
                        canvas.width,
                        canvas.height,
                        detections,
                        config.showBoundingBoxes,
                        config.showConfidenceLabel
                      );
                      updateMetrics({
                        latencyMs: latencyMs || Math.round(endT - startT),
                        modelOnline: true,
                      });
                    } catch (err) {
                      updateMetrics({ modelOnline: false });
                    }
                  }
                }, 'image/jpeg', 0.85);
              }
            }
          } catch (err) {
            console.error('Inference step failed:', err);
          } finally {
            // Throttling step based on target FPS configuration
            const delayMs = Math.max(1000 / config.targetFps, 30);
            setTimeout(() => {
              isProcessingFrameRef.current = false;
            }, delayMs);
          }
        }
      }

      animFrameId = requestAnimationFrame(runInferenceLoop);
    };

    if (isStreaming || config.useSimulatedEngine) {
      animFrameId = requestAnimationFrame(runInferenceLoop);
    }

    return () => {
      cancelAnimationFrame(animFrameId);
    };
  }, [
    videoRef,
    canvasRef,
    isStreaming,
    config,
    updateMetrics,
    setActiveDetections,
    addDetectionsToHistory,
  ]);
};
