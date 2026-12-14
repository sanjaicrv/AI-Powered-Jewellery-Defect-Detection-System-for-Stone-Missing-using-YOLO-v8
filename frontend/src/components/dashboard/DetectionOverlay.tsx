import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle2, ShieldAlert, Cpu, Crosshair, Sparkles } from 'lucide-react';
import { useDetection } from '../../context/DetectionContext';
import { Badge } from '../common/Badge';

export const DetectionOverlay: React.FC = () => {
  const { activeDetections } = useDetection();

  const hasDefects = activeDetections.length > 0;

  return (
    <div className="glass-panel rounded-3xl p-6 border border-slate-800 shadow-2xl h-full flex flex-col justify-between">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-400" /> LIVE DETECTION ANALYSIS
          </h3>
          <Badge variant={hasDefects ? 'red' : 'emerald'} pulse>
            {hasDefects ? `${activeDetections.length} DEFECT FLAGGED` : 'PASS / CLEAR'}
          </Badge>
        </div>

        {/* Content Box */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {hasDefects ? (
              activeDetections.map((det) => (
                <motion.div
                  key={det.id}
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  className="rounded-2xl bg-red-950/20 border border-red-500/30 p-4 space-y-3 relative overflow-hidden"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-red-400 uppercase tracking-widest block mb-0.5">
                        DEFECT CLASS DETECTED
                      </span>
                      <h4 className="text-base font-extrabold text-slate-100 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                        {det.className}
                      </h4>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-amber-400 block">
                        {(det.confidence * 100).toFixed(1)}%
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">CONFIDENCE</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
                    <div>
                      <span className="text-slate-400 text-[10px] block">INSPECTION AREA:</span>
                      <span className="text-slate-200 font-semibold">{det.inspectionArea || 'Center Mount'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">TIMESTAMP:</span>
                      <span className="text-slate-200 font-semibold">{det.timestamp}</span>
                    </div>
                    <div className="col-span-2 pt-1 border-t border-slate-800/60 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Crosshair className="w-3 h-3 text-amber-400" /> Bounding Box:
                      </span>
                      <span className="text-amber-300">
                        [{Math.round(det.bbox.x)}, {Math.round(det.bbox.y)}, {Math.round(det.bbox.width)}, {Math.round(det.bbox.height)}]
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-2xl bg-emerald-950/20 border border-emerald-500/20 p-6 text-center space-y-3"
              >
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-200">No Defects Detected</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Jewellery piece meets all quality standards. Solitaire stones and prongs intact.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Model Spec Note Footer */}
      <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
        <span className="flex items-center gap-1">
          <Cpu className="w-3.5 h-3.5 text-amber-400" /> Inference Engine:
        </span>
        <span className="text-amber-400 font-bold">YOLOv8 (best.pt)</span>
      </div>
    </div>
  );
};
