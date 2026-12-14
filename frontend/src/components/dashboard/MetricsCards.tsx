import React from 'react';
import { Eye, ShieldAlert, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useDetection } from '../../context/DetectionContext';

export const MetricsCards: React.FC = () => {
  const { metrics } = useDetection();

  const defectPercentage = ((metrics.totalDefectsFound / Math.max(metrics.totalInspected, 1)) * 100).toFixed(2);
  const passPercentage = (100 - parseFloat(defectPercentage)).toFixed(2);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Metric 1 */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-2 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">
            Total Inspected
          </span>
          <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
            <Eye className="w-5 h-5" />
          </div>
        </div>
        <p className="text-3xl font-black text-slate-100 font-mono">
          {metrics.totalInspected.toLocaleString()}
        </p>
        <p className="text-[11px] text-slate-400">Continuous automated webcam scanning</p>
      </div>

      {/* Metric 2 */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-2 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">
            Defects Flagged
          </span>
          <div className="w-9 h-9 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
        <p className="text-3xl font-black text-red-400 font-mono">
          {metrics.totalDefectsFound.toLocaleString()}
        </p>
        <p className="text-[11px] text-red-400/80">Missing stones & prong deformations</p>
      </div>

      {/* Metric 3 */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-2 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">
            Defect Rate
          </span>
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>
        <p className="text-3xl font-black text-amber-400 font-mono">
          {defectPercentage}%
        </p>
        <p className="text-[11px] text-slate-400">Sub-millimeter YOLOv8 precision</p>
      </div>

      {/* Metric 4 */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-2 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">
            Pass Rate
          </span>
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
        <p className="text-3xl font-black text-emerald-400 font-mono">
          {passPercentage}%
        </p>
        <p className="text-[11px] text-emerald-400/80">Verified high-quality jewellery</p>
      </div>
    </div>
  );
};
