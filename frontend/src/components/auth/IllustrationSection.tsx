import React from 'react';
import { motion } from 'framer-motion';
import {
  Camera,
  Cpu,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Layers,
  Sparkles,
  Activity,
  Scan,
} from 'lucide-react';

export const IllustrationSection: React.FC = () => {
  return (
    <div className="relative w-full my-6 font-sans">
      
      {/* 6 FLOATING METRIC CARDS AROUND VISUALIZER */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-4">
        <motion.div
          whileHover={{ y: -3, scale: 1.02 }}
          className="p-3 bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-md shadow-slate-200/50 flex items-center gap-2.5"
        >
          <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center font-black text-xs">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <span className="text-sm font-black text-slate-900 block leading-tight">99.8%</span>
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Detection Accuracy</span>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -3, scale: 1.02 }}
          className="p-3 bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-md shadow-slate-200/50 flex items-center gap-2.5"
        >
          <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center font-black text-xs">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <span className="text-sm font-black text-slate-900 block leading-tight">48 ms</span>
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Inference Time</span>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -3, scale: 1.02 }}
          className="p-3 bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-md shadow-slate-200/50 flex items-center gap-2.5"
        >
          <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center font-black text-xs">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <span className="text-sm font-black text-slate-900 block leading-tight">60 FPS</span>
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Live Detection</span>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -3, scale: 1.02 }}
          className="p-3 bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-md shadow-slate-200/50 flex items-center gap-2.5"
        >
          <div className="w-8 h-8 rounded-xl bg-purple-50 border border-purple-200 text-purple-600 flex items-center justify-center font-black text-xs">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <span className="text-sm font-black text-slate-900 block leading-tight">YOLOv8</span>
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Engine Running</span>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -3, scale: 1.02 }}
          className="p-3 bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-md shadow-slate-200/50 flex items-center gap-2.5"
        >
          <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center font-black text-xs">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <span className="text-sm font-black text-slate-900 block leading-tight">95,000+</span>
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Inspections Done</span>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -3, scale: 1.02 }}
          className="p-3 bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-md shadow-slate-200/50 flex items-center gap-2.5"
        >
          <div className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center font-black text-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="text-sm font-black text-slate-900 block leading-tight">AI Powered</span>
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Neural Optic v4.2</span>
          </div>
        </motion.div>
      </div>

      {/* INDUSTRIAL INSPECTION DASHBOARD VIEWPORT */}
      <div className="relative w-full rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl shadow-indigo-950/20 overflow-hidden text-white min-h-[360px] p-5 flex flex-col justify-between">
        
        {/* Top Header Overlay: Camera Feed + Badges */}
        <div className="relative z-20 flex items-center justify-between gap-2 pb-3 border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-sm rounded-xl px-3 py-2">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-500/20 border border-rose-500/40 text-rose-400 text-[11px] font-black uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <span>LIVE CAM-01</span>
            </div>
            <span className="text-xs font-mono text-slate-400 hidden sm:inline">
              1920x1080 @ 60fps
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-[11px] font-mono font-bold">
              YOLOv8 Gem-Optic v4.2
            </span>
            <span className="px-2 py-1 rounded-md bg-slate-800 border border-slate-700 text-emerald-400 text-[11px] font-mono font-bold">
              48ms
            </span>
          </div>
        </div>

        {/* CANVASES / GRAPHICS VIEWPORT */}
        <div className="relative my-4 py-8 flex items-center justify-around gap-4 z-10">
          
          {/* ANIMATED VERTICAL LASER SCAN LINE */}
          <motion.div
            animate={{ top: ['0%', '100%', '0%'] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#22d3ee] z-30 pointer-events-none"
          />

          {/* ITEM 1: DIAMOND RING */}
          <div className="relative flex flex-col items-center group">
            <div className="relative w-28 h-28 rounded-2xl bg-slate-800/60 border border-slate-700/80 flex items-center justify-center p-3">
              {/* CSS Ring Graphic */}
              <div className="relative w-16 h-16 rounded-full border-4 border-amber-400/90 flex items-center justify-center shadow-lg shadow-amber-500/10">
                <div className="absolute -top-3 w-6 h-6 rotate-45 bg-cyan-400 border border-white shadow-[0_0_12px_#38bdf8]" />
              </div>

              {/* Bounding Box 1: Missing Stone */}
              <motion.div
                animate={{ scale: [1, 1.03, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-1 rounded-xl border-2 border-rose-500 bg-rose-500/10 flex flex-col justify-between p-1.5"
              >
                <div className="self-start px-1.5 py-0.5 rounded bg-rose-600 text-white text-[9px] font-mono font-extrabold shadow-sm flex items-center gap-1">
                  <AlertTriangle className="w-2.5 h-2.5" />
                  <span>Missing Stone 98.4%</span>
                </div>
              </motion.div>
            </div>
            <span className="text-[11px] font-bold text-slate-300 mt-2">Diamond Solitaire</span>
          </div>

          {/* ITEM 2: NECKLACE */}
          <div className="relative flex flex-col items-center group">
            <div className="relative w-28 h-28 rounded-2xl bg-slate-800/60 border border-slate-700/80 flex items-center justify-center p-3">
              {/* CSS Necklace Chain & Pendant */}
              <div className="w-16 h-16 rounded-b-full border-b-4 border-slate-300 flex items-end justify-center pb-1">
                <div className="w-5 h-7 rounded-b-md bg-emerald-400 border border-white shadow-[0_0_10px_#34d399]" />
              </div>

              {/* Bounding Box 2: Broken Prong */}
              <motion.div
                animate={{ scale: [1, 1.03, 1] }}
                transition={{ duration: 2.3, repeat: Infinity }}
                className="absolute inset-1 rounded-xl border-2 border-amber-400 bg-amber-400/10 flex flex-col justify-between p-1.5"
              >
                <div className="self-start px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[9px] font-mono font-extrabold shadow-sm flex items-center gap-1">
                  <Flame className="w-2.5 h-2.5" />
                  <span>Broken Prong 96.2%</span>
                </div>
              </motion.div>
            </div>
            <span className="text-[11px] font-bold text-slate-300 mt-2">Emerald Necklace</span>
          </div>

          {/* ITEM 3: PENDANT */}
          <div className="relative flex flex-col items-center group hidden sm:flex">
            <div className="relative w-28 h-28 rounded-2xl bg-slate-800/60 border border-slate-700/80 flex items-center justify-center p-3">
              {/* CSS Gold Pendant */}
              <div className="w-12 h-14 rounded-full border-2 border-amber-300 bg-amber-500/20 flex items-center justify-center">
                <div className="w-6 h-6 rotate-45 bg-indigo-400 border border-white shadow-[0_0_10px_#818cf8]" />
              </div>

              {/* Bounding Box 3: Surface Crack */}
              <motion.div
                animate={{ scale: [1, 1.03, 1] }}
                transition={{ duration: 2.6, repeat: Infinity }}
                className="absolute inset-1 rounded-xl border-2 border-cyan-400 bg-cyan-400/10 flex flex-col justify-between p-1.5"
              >
                <div className="self-start px-1.5 py-0.5 rounded bg-cyan-600 text-white text-[9px] font-mono font-extrabold shadow-sm flex items-center gap-1">
                  <Scan className="w-2.5 h-2.5" />
                  <span>Surface Crack 99.1%</span>
                </div>
              </motion.div>
            </div>
            <span className="text-[11px] font-bold text-slate-300 mt-2">Gold Pendant</span>
          </div>

        </div>

        {/* BOTTOM STATUS TELEMETRY BAR */}
        <div className="relative z-20 flex items-center justify-between text-xs text-slate-400 font-mono bg-slate-900/80 px-3 py-2 rounded-xl border border-slate-800">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>NVIDIA TensorRT GPU Accelerated</span>
          </div>
          <span>FPS: 60.0 | Latency: 48ms</span>
        </div>

      </div>

    </div>
  );
};

export default IllustrationSection;
