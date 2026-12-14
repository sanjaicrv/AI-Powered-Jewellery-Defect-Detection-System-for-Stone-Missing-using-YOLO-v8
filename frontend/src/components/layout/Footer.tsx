import React from 'react';
import { Sparkles, Shield, Cpu, Lock, CheckCircle2 } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-slate-950 border-t border-slate-800/80 text-slate-400 py-12 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800/60">
          {/* Brand Col */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-slate-100 tracking-wide font-sans">
                AURA<span className="text-amber-400">.AI</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Industrial sub-millimeter computer vision for automated luxury jewellery quality inspection. Powered by custom YOLOv8 deep neural inference.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> ISO 27001 Certified
              </span>
            </div>
          </div>

          {/* Technology Col */}
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-amber-400" /> AI Architecture
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><span className="hover:text-slate-200 transition-colors">YOLOv8 Engine (best.pt)</span></li>
              <li><span className="hover:text-slate-200 transition-colors">Sub-Millimeter Prong Scanning</span></li>
              <li><span className="hover:text-slate-200 transition-colors">FastAPI Real-Time Pipeline</span></li>
              <li><span className="hover:text-slate-200 transition-colors">Zero-Flicker Canvas Rendering</span></li>
            </ul>
          </div>

          {/* Security Col */}
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-amber-400" /> Security & Compliance
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><span className="hover:text-slate-200 transition-colors">JWT Authenticated API</span></li>
              <li><span className="hover:text-slate-200 transition-colors">Google OAuth 2.0 Ready</span></li>
              <li><span className="hover:text-slate-200 transition-colors">Local On-Premises Option</span></li>
              <li><span className="hover:text-slate-200 transition-colors">Audit Trail Log History</span></li>
            </ul>
          </div>

          {/* System Specs Col */}
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-amber-400" /> Enterprise Specs
            </h4>
            <div className="glass-card p-3 rounded-xl space-y-2 text-[11px] font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">Inference Engine:</span>
                <span className="text-amber-400 font-bold">YOLOv8-Custom</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Target Defect:</span>
                <span className="text-emerald-400 font-bold">Missing Stones</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">FPS Latency:</span>
                <span className="text-slate-200">&lt; 15 ms</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
          <p>© {new Date().getFullYear()} AURA AI Systems Inc. All rights reserved.</p>
          <p className="font-mono text-[11px] pt-2 sm:pt-0">
            Deployed Model: <span className="text-amber-400">best.pt</span> (Production Black-Box Engine)
          </p>
        </div>
      </div>
    </footer>
  );
};
