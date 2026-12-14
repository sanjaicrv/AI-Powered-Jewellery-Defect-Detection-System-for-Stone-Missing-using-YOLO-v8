import React, { useState } from 'react';
import { Sliders, Cpu, Globe, Zap, Eye, Check, RefreshCw } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useDetection } from '../../context/DetectionContext';
import { Button } from '../common/Button';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { config, updateConfig } = useDetection();

  const [endpointUrl, setEndpointUrl] = useState(config.endpointUrl);
  const [confidenceThreshold, setConfidenceThreshold] = useState(config.confidenceThreshold);
  const [targetFps, setTargetFps] = useState(config.targetFps);
  const [showBoundingBoxes, setShowBoundingBoxes] = useState(config.showBoundingBoxes);
  const [showConfidenceLabel, setShowConfidenceLabel] = useState(config.showConfidenceLabel);
  const [useSimulatedEngine, setUseSimulatedEngine] = useState(config.useSimulatedEngine);

  const handleSave = () => {
    updateConfig({
      endpointUrl,
      confidenceThreshold,
      targetFps,
      showBoundingBoxes,
      showConfidenceLabel,
      useSimulatedEngine,
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="YOLOv8 Inference Engine Settings">
      <div className="space-y-6 text-sm">
        {/* Connection Engine Mode Toggle */}
        <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-3">
          <label className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider block">
            INFERENCE ENGINE PIPELINE
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setUseSimulatedEngine(true)}
              className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                useSimulatedEngine
                  ? 'bg-amber-500/10 border-amber-500/50 text-slate-100 shadow-md shadow-amber-500/10'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex justify-between items-center w-full mb-1">
                <span className="font-bold text-xs text-amber-400">Simulated Engine</span>
                {useSimulatedEngine && <Check className="w-4 h-4 text-amber-400" />}
              </div>
              <p className="text-[11px] text-slate-400 leading-tight">
                Runs client-side visual simulation without requiring active FastAPI backend.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setUseSimulatedEngine(false)}
              className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                !useSimulatedEngine
                  ? 'bg-emerald-500/10 border-emerald-500/50 text-slate-100 shadow-md shadow-emerald-500/10'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex justify-between items-center w-full mb-1">
                <span className="font-bold text-xs text-emerald-400">FastAPI REST Server</span>
                {!useSimulatedEngine && <Check className="w-4 h-4 text-emerald-400" />}
              </div>
              <p className="text-[11px] text-slate-400 leading-tight">
                Posts webcam frame blobs directly to your FastAPI inference URL.
              </p>
            </button>
          </div>
        </div>

        {/* FastAPI Endpoint URL */}
        <div className="space-y-2">
          <label className="text-xs font-mono font-bold text-slate-300 flex items-center gap-2">
            <Globe className="w-4 h-4 text-amber-400" /> FastAPI Endpoint URL
          </label>
          <input
            type="url"
            value={endpointUrl}
            onChange={(e) => setEndpointUrl(e.target.value)}
            disabled={useSimulatedEngine}
            placeholder="http://localhost:8000/predict"
            className="w-full glass-input px-4 py-2.5 rounded-xl font-mono text-xs disabled:opacity-50"
          />
          <p className="text-[11px] text-slate-400">
            Expects POST request accepting multipart image file and returning JSON bounding boxes.
          </p>
        </div>

        {/* Sliders Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Confidence Threshold */}
          <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-slate-300 font-bold">Confidence Filter:</span>
              <span className="text-amber-400 font-bold">{confidenceThreshold}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="95"
              step="5"
              value={confidenceThreshold}
              onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <p className="text-[10px] text-slate-400">
              Ignore predictions with confidence lower than this threshold.
            </p>
          </div>

          {/* Target FPS */}
          <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-slate-300 font-bold">Max Target FPS:</span>
              <span className="text-emerald-400 font-bold">{targetFps} FPS</span>
            </div>
            <input
              type="range"
              min="5"
              max="30"
              step="5"
              value={targetFps}
              onChange={(e) => setTargetFps(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <p className="text-[10px] text-slate-400">
              Adjust frame capture rate for client GPU optimization.
            </p>
          </div>
        </div>

        {/* Checkbox Toggles */}
        <div className="space-y-3 pt-2">
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showBoundingBoxes}
              onChange={(e) => setShowBoundingBoxes(e.target.checked)}
              className="w-4 h-4 accent-amber-500 rounded"
            />
            <span className="text-xs font-semibold text-slate-200">
              Render Bounding Boxes on Canvas Stream
            </span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showConfidenceLabel}
              onChange={(e) => setShowConfidenceLabel(e.target.checked)}
              className="w-4 h-4 accent-amber-500 rounded"
            />
            <span className="text-xs font-semibold text-slate-200">
              Show Class Name & Confidence Percentage Badges
            </span>
          </label>
        </div>

        {/* Modal Actions */}
        <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSave}>
            Save Engine Configuration
          </Button>
        </div>
      </div>
    </Modal>
  );
};
