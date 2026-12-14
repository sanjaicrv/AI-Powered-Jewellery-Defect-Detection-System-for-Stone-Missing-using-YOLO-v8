import React, { createContext, useContext, useState, ReactNode } from 'react';
import { DetectionItem, InferenceMetrics, InferenceConfig } from '../types';
import { INITIAL_MOCK_HISTORY } from '../utils/mockEngine';

interface DetectionContextType {
  activeDetections: DetectionItem[];
  setActiveDetections: (items: DetectionItem[]) => void;
  history: DetectionItem[];
  addDetectionsToHistory: (items: DetectionItem[]) => void;
  clearHistory: () => void;
  metrics: InferenceMetrics;
  updateMetrics: (partial: Partial<InferenceMetrics>) => void;
  config: InferenceConfig;
  updateConfig: (partial: Partial<InferenceConfig>) => void;
}

const DEFAULT_CONFIG: InferenceConfig = {
  endpointUrl: 'http://localhost:8000/predict',
  confidenceThreshold: 50,
  targetFps: 15,
  autoCapture: true,
  showBoundingBoxes: true,
  showConfidenceLabel: true,
  useSimulatedEngine: true, // Default enabled so demo works immediately out of the box
};

const DEFAULT_METRICS: InferenceMetrics = {
  fps: 0,
  latencyMs: 14,
  totalInspected: 1420,
  totalDefectsFound: 18,
  accuracyRate: 99.82,
  cameraConnected: false,
  modelOnline: true,
  modelName: 'YOLOv8-Jewel-best.pt',
  backendEndpoint: 'http://localhost:8000/predict',
  isSimulated: true,
};

const DetectionContext = createContext<DetectionContextType | undefined>(undefined);

export const DetectionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeDetections, setActiveDetections] = useState<DetectionItem[]>([]);
  const [history, setHistory] = useState<DetectionItem[]>(INITIAL_MOCK_HISTORY);
  const [metrics, setMetrics] = useState<InferenceMetrics>(DEFAULT_METRICS);
  const [config, setConfig] = useState<InferenceConfig>(DEFAULT_CONFIG);

  const addDetectionsToHistory = (newItems: DetectionItem[]) => {
    if (newItems.length === 0) return;

    setHistory((prev) => {
      // Avoid duplicate IDs
      const existingIds = new Set(prev.map((i) => i.id));
      const filteredNew = newItems.filter((item) => !existingIds.has(item.id));
      return [...filteredNew, ...prev];
    });

    setMetrics((prev) => ({
      ...prev,
      totalInspected: prev.totalInspected + 1,
      totalDefectsFound: prev.totalDefectsFound + newItems.length,
    }));
  };

  const clearHistory = () => {
    setHistory([]);
  };

  const updateMetrics = (partial: Partial<InferenceMetrics>) => {
    setMetrics((prev) => ({ ...prev, ...partial }));
  };

  const updateConfig = (partial: Partial<InferenceConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...partial };
      setMetrics((m) => ({
        ...m,
        isSimulated: next.useSimulatedEngine,
        backendEndpoint: next.endpointUrl,
      }));
      return next;
    });
  };

  return (
    <DetectionContext.Provider
      value={{
        activeDetections,
        setActiveDetections,
        history,
        addDetectionsToHistory,
        clearHistory,
        metrics,
        updateMetrics,
        config,
        updateConfig,
      }}
    >
      {children}
    </DetectionContext.Provider>
  );
};

export const useDetection = (): DetectionContextType => {
  const context = useContext(DetectionContext);
  if (!context) {
    throw new Error('useDetection must be used within a DetectionProvider');
  }
  return context;
};
