import React from 'react';
import { Cpu, ChevronDown } from 'lucide-react';

export interface ModelOption {
  id: string;
  name: string;
  badge?: string;
  description?: string;
}

export const AI_MODELS: ModelOption[] = [
  {
    id: 'yolo-v8-gem-v4',
    name: 'YOLOv8 Gem-Optic High-Precision (v4.2)',
    badge: 'Production',
    description: 'Optimized for sub-millimeter jewel flaw detection',
  },
  {
    id: 'yolo-v8-nano',
    name: 'YOLOv8 Nano (Low-Power Fast Mobile)',
    badge: 'Fast',
    description: 'Low-latency mobile & handheld camera telemetry',
  },
  {
    id: 'yolo-v9-beta',
    name: 'YOLOv9 Gemological Experimental (v9.0-beta)',
    badge: 'Beta',
    description: 'Next-gen attention weights for multi-facet stone checks',
  },
  {
    id: 'yolo-v8-macro',
    name: 'YOLOv8 Optical Macrography Ultra-Res',
    badge: '4K Macro',
    description: 'Ultra high-definition macro lens surface crack mapping',
  },
];

export interface ModelSelectorProps {
  value: string;
  onChange: (modelId: string) => void;
  disabled?: boolean;
  className?: string;
  showLabel?: boolean;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  value,
  onChange,
  disabled = false,
  className = '',
  showLabel = true,
}) => {
  const selectedModelObj = AI_MODELS.find((m) => m.id === value) || AI_MODELS[0];

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <label htmlFor="model-selector-input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          Active Inference Engine Model
        </label>
      )}

      <div className="relative group">
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors pointer-events-none z-10">
          <Cpu className="w-4 h-4" />
        </div>

        <select
          id="model-selector-input"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-10 pr-10 py-3 text-sm font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 appearance-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {AI_MODELS.map((model) => (
            <option key={model.id} value={model.id}>
              {model.name} {model.badge ? `[${model.badge}]` : ''}
            </option>
          ))}
        </select>

        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
          <ChevronDown className="w-4 h-4" />
        </div>
      </div>

      {selectedModelObj?.description && (
        <p className="mt-1.5 text-[11px] font-medium text-slate-500">
          {selectedModelObj.description}
        </p>
      )}
    </div>
  );
};

export default ModelSelector;
