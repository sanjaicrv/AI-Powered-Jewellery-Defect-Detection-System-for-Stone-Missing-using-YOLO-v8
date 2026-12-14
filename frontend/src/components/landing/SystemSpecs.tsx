import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Check, Terminal, Layers } from 'lucide-react';
import { Badge } from '../common/Badge';

export const SystemSpecs: React.FC = () => {
  return (
    <section className="py-20 relative bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-8 md:p-12 border border-slate-800 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <Badge variant="amber">DEPLOYMENT READY</Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
              Pre-Trained <span className="text-gradient-gold">best.pt</span> Model Compatibility
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Our frontend system operates as a pure black-box consumer for your already trained YOLOv8 model. No retraining or dataset adjustments required.
            </p>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span>FastAPI endpoint JSON contract schema support</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span>FPS throttling controls for smooth client GPU frame processing</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span>Instant simulation fallback when FastAPI server is starting</span>
              </li>
            </ul>
          </div>

          {/* Terminal / Code Box */}
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 font-mono text-xs text-slate-300 space-y-3 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-amber-400" />
                <span className="text-slate-400 font-bold">FastAPI Contract Payload</span>
              </div>
              <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                HTTP 200 OK
              </span>
            </div>
            <pre className="text-amber-300/90 overflow-x-auto leading-relaxed">
{`{
  "status": "success",
  "processing_time_ms": 12.4,
  "model_version": "YOLOv8-jewel-best.pt",
  "predictions": [
    {
      "box": [142, 85, 230, 175],
      "class_id": 0,
      "class_name": "missing_stone",
      "confidence": 0.984
    }
  ]
}`}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
};
