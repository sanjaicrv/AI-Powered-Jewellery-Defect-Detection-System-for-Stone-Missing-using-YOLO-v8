import React, { useState } from 'react';
import { Cpu, Save, Check, Volume2, VolumeX, Info } from 'lucide-react';
import { ModelSelector } from './ModelSelector';

export const AiNeuralModelSettings: React.FC = () => {
  // State management for AI Neural Model configuration
  const [selectedModel, setSelectedModel] = useState<string>('yolo-v8-gem-v4');
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(75);
  const [iouThreshold, setIouThreshold] = useState<number>(45);
  const [realTimeAudioAlerts, setRealTimeAudioAlerts] = useState<boolean>(true);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
    }, 3000);
  };

  return (
    <div className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 text-slate-900 font-sans">
      
      {/* Header Title */}
      <div className="flex items-center gap-3 pb-6 mb-6 border-b border-slate-100">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0 shadow-2xs">
          <Cpu className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 tracking-tight leading-snug">
            AI Neural Model Configuration
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Adjust real-time YOLOv8 defect detection thresholds &amp; inference engine options.
          </p>
        </div>
      </div>

      {/* Configuration Form */}
      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Modular Independent Child Component: ModelSelector */}
        <ModelSelector
          value={selectedModel}
          onChange={(newModel) => setSelectedModel(newModel)}
        />

        {/* Confidence Threshold Slider (0 - 100%) */}
        <div className="bg-slate-50/60 rounded-xl border border-slate-200/80 p-4">
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="confidence-slider" className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Defect Confidence Threshold
            </label>
            <span className="font-mono text-sm font-extrabold text-indigo-600 bg-indigo-50 border border-indigo-200/80 px-2.5 py-0.5 rounded-lg shadow-2xs">
              {confidenceThreshold}%
            </span>
          </div>
          
          <input
            id="confidence-slider"
            type="range"
            min="0"
            max="100"
            step="1"
            value={confidenceThreshold}
            onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
          />

          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-slate-500 font-medium">
            <Info className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span>Defects with confidence lower than {confidenceThreshold}% will be ignored on the live canvas.</span>
          </div>
        </div>

        {/* IoU Suppression Slider (0 - 100%) */}
        <div className="bg-slate-50/60 rounded-xl border border-slate-200/80 p-4">
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="iou-slider" className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              IoU Overlap Suppression Threshold
            </label>
            <span className="font-mono text-sm font-extrabold text-indigo-600 bg-indigo-50 border border-indigo-200/80 px-2.5 py-0.5 rounded-lg shadow-2xs">
              {iouThreshold}%
            </span>
          </div>
          
          <input
            id="iou-slider"
            type="range"
            min="0"
            max="100"
            step="1"
            value={iouThreshold}
            onChange={(e) => setIouThreshold(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
          />

          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-slate-500 font-medium">
            <Info className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span>Controls non-maximum suppression (NMS) bounding box merge aggressiveness.</span>
          </div>
        </div>

        {/* Real-Time Audio & Banner Alerts Switch */}
        <div
          className="flex items-center justify-between p-4 bg-slate-50/60 rounded-xl border border-slate-200/80 cursor-pointer select-none"
          onClick={() => setRealTimeAudioAlerts(!realTimeAudioAlerts)}
        >
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg ${realTimeAudioAlerts ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-500'} flex items-center justify-center transition-colors`}>
              {realTimeAudioAlerts ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </div>
            <div>
              <span className="text-xs font-bold text-slate-800 block">
                Real-Time Audio Alerts &amp; Banner Signals
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                Play an audible alert tone when critical defects (e.g. cracked stone) are detected.
              </span>
            </div>
          </div>

          <div className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${realTimeAudioAlerts ? 'bg-indigo-600' : 'bg-slate-300'}`}>
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${realTimeAudioAlerts ? 'translate-x-5' : 'translate-x-0'}`}
            />
          </div>
        </div>

        {/* Save Button & Feedback State */}
        <div className="pt-2 flex items-center justify-between">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-xs shadow-md shadow-indigo-500/20 flex items-center gap-2 transition-all duration-200 cursor-pointer"
          >
            {isSaved ? (
              <>
                <Check className="w-4 h-4" />
                <span>Configuration Saved!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Model Configuration</span>
              </>
            )}
          </button>

          {isSaved && (
            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Updated production weights
            </span>
          )}
        </div>

      </form>
    </div>
  );
};

export default AiNeuralModelSettings;
