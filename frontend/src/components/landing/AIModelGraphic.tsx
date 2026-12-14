import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, ShieldAlert, Cpu, Activity } from 'lucide-react';
import { Badge } from '../common/Badge';

export const AIModelGraphic: React.FC = () => {
  return (
    <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Outer Glowing Frame */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="glass-panel rounded-3xl p-4 sm:p-8 border border-amber-500/20 shadow-2xl relative overflow-hidden bg-slate-950/80"
      >
        {/* Top Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
            <span className="text-sm font-mono text-slate-200 font-bold uppercase tracking-wider">
              LIVE WEBCAM INFERENCE FEED
            </span>
            <Badge variant="amber" size="sm">
              STREAMING 60 FPS
            </Badge>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <Activity className="w-4 h-4" /> LATENCY: 12ms
            </span>
            <span className="hidden sm:inline-block text-slate-600">|</span>
            <span className="hidden sm:flex items-center gap-1 text-slate-300">
              <Cpu className="w-4 h-4 text-amber-400" /> YOLOv8 best.pt
            </span>
          </div>
        </div>

        {/* Live Graphic Viewport */}
        <div className="relative aspect-video w-full rounded-2xl bg-slate-900 overflow-hidden border border-slate-800 bg-grid-pattern flex items-center justify-center">
          {/* Laser Scan Line */}
          <div className="laser-line" />

          {/* Diamond Ring Vector Art */}
          <div className="relative z-10 flex items-center justify-center scale-90 sm:scale-110">
            <svg
              width="320"
              height="320"
              viewBox="0 0 320 320"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-[0_0_35px_rgba(245,158,11,0.15)]"
            >
              {/* Ring Platinum Band */}
              <circle
                cx="160"
                cy="190"
                r="85"
                stroke="url(#ringGradient)"
                strokeWidth="18"
                strokeDasharray="4 2"
              />
              <circle cx="160" cy="190" r="85" stroke="#475569" strokeWidth="2" />

              {/* Ring Solitaire Mount Settings */}
              <path d="M130 115 L160 80 L190 115 Z" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
              <path d="M125 110 L135 125" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
              <path d="M195 110 L185 125" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />

              {/* Missing Stone Hole Indicator (Dashed Void) */}
              <circle
                cx="160"
                cy="82"
                r="22"
                fill="rgba(239, 68, 68, 0.15)"
                stroke="#ef4444"
                strokeWidth="2.5"
                strokeDasharray="4 4"
                className="animate-pulse"
              />

              {/* Diamond Facet Geometry Mock for surrounding stones */}
              <polygon points="110,120 120,110 130,120 120,130" fill="#38bdf8" opacity="0.8" />
              <polygon points="190,120 200,110 210,120 200,130" fill="#38bdf8" opacity="0.8" />

              <defs>
                <linearGradient id="ringGradient" x1="0" y1="0" x2="320" y2="320">
                  <stop offset="0%" stopColor="#94a3b8" />
                  <stop offset="50%" stopColor="#f8fafc" />
                  <stop offset="100%" stopColor="#475569" />
                </linearGradient>
              </defs>
            </svg>

            {/* Bounding Box Overlay #1 (Missing Stone - Red Flag) */}
            <div className="absolute top-[38px] left-[110px] w-[100px] h-[90px] border-2 border-red-500 rounded-lg bg-red-500/10 shadow-[0_0_20px_rgba(239,68,68,0.5)] flex flex-col justify-between p-1">
              <div className="flex justify-between items-start">
                <span className="bg-red-600 text-white text-[10px] font-bold font-mono px-1.5 py-0.5 rounded shadow flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> MISSING STONE 98.4%
                </span>
              </div>
              <div className="flex justify-between items-end text-[9px] font-mono text-red-300">
                <span>P-CROWN #1</span>
                <span>CONF: 0.984</span>
              </div>
            </div>

            {/* Bounding Box Overlay #2 (Prong Check - Passed) */}
            <div className="absolute top-[120px] left-[55px] w-[50px] h-[50px] border border-emerald-500/80 rounded bg-emerald-500/10 shadow-[0_0_10px_rgba(16,185,129,0.3)] p-1">
              <span className="bg-emerald-600/90 text-white text-[8px] font-bold font-mono px-1 py-0.2 rounded flex items-center gap-0.5">
                <CheckCircle className="w-2.5 h-2.5" /> OK
              </span>
            </div>
          </div>

          {/* Floating AI Insight Card */}
          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="absolute bottom-4 right-4 glass-panel border-amber-500/30 p-3.5 rounded-2xl max-w-xs shadow-xl hidden sm:block"
          >
            <div className="flex items-center gap-2 mb-1">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              <span className="text-xs font-bold text-slate-100">DEFECT DETECTED</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-tight">
              YOLOv8 flagged 1 missing center solitaire stone with 98.4% confidence rating.
            </p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};
