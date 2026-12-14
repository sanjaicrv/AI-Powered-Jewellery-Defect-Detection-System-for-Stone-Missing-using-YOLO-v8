import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle2, FileText, Camera } from 'lucide-react';

export const SoftwareVisualizer: React.FC = () => {
  const [step, setStep] = useState<number>(1);
  const [confidence, setConfidence] = useState<number>(89.7);

  // Smooth sequential animation loop (1 -> 2 -> 3 -> 4 -> Loop)
  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev >= 4) {
          const values = [89.7, 91.4, 88.2, 92.0];
          setConfidence(values[Math.floor(Math.random() * values.length)]);
          return 1;
        }
        return prev + 1;
      });
    }, 2600);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full font-sans">
      
      {/* SONY ALPHA / BLACKMAGIC STYLE LIVE CAMERA VIEWPORT */}
      <div className="relative w-full rounded-[32px] bg-[#0B0F17] border border-slate-800 shadow-[0_30px_90px_rgba(15,23,42,0.30)] overflow-hidden">
        
        {/* CAMERA HUD TOP BAR */}
        <div className="px-6 py-4 bg-[#0F172A]/90 backdrop-blur-md border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-300">
          <div className="flex items-center gap-3">
            {/* LIVE Recording Dot */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-500 font-bold">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <span>LIVE</span>
            </div>
            <span className="text-slate-600">|</span>
            <div className="flex items-center gap-1.5 text-slate-300">
              <Camera className="w-3.5 h-3.5 text-[#4F46E5]" />
              <span>Optical Macro Lens 50mm</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[#10B981] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#10B981]" />
              <span>AI Connected</span>
            </span>
          </div>
        </div>

        {/* CAMERA VIEWFINDER CANVAS */}
        <div className="relative p-6 sm:p-8 min-h-[380px] flex items-center justify-center overflow-hidden">
          
          {/* Subtle Grid overlay */}
          <div
            className="absolute inset-0 opacity-[0.05] pointer-events-none"
            style={{
              backgroundImage: `linear-gradient(#FFFFFF 1px, transparent 1px), linear-gradient(90deg, #FFFFFF 1px, transparent 1px)`,
              backgroundSize: '32px 32px',
            }}
          />

          {/* VIEWPORT CORNER RETICLES [ ] */}
          <div className="absolute top-6 left-6 w-8 h-8 border-t-2 border-l-2 border-slate-500/50" />
          <div className="absolute top-6 right-6 w-8 h-8 border-t-2 border-r-2 border-slate-500/50" />
          <div className="absolute bottom-6 left-6 w-8 h-8 border-b-2 border-l-2 border-slate-500/50" />
          <div className="absolute bottom-6 right-6 w-8 h-8 border-b-2 border-r-2 border-slate-500/50" />

          {/* RING GRAPHIC WITH SUBTLE ROTATION */}
          <div className="relative z-10 w-44 h-44 rounded-full border-4 border-amber-400/80 flex items-center justify-center bg-slate-900/80 shadow-2xl">
            
            <div className="relative w-22 h-22 rounded-full border-2 border-amber-300 flex items-center justify-center">
              {/* Vacant Cavity */}
              <div className="w-10 h-10 rounded-full border-2 border-dashed border-rose-500 bg-rose-500/20 flex items-center justify-center">
                <span className="text-[10px] font-mono font-bold text-rose-400">EMPTY</span>
              </div>
            </div>

            {/* RED BOUNDING BOX HIGHLIGHT (Stage 3 & 4) */}
            <AnimatePresence>
              {step >= 3 && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute -top-4 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold shadow-lg flex items-center gap-1.5 z-30"
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Missing Stone Detected</span>
                </motion.div>
              )}
            </AnimatePresence>

          </div>

          {/* BLUE LASER SCAN BAR (Stage 2) */}
          <AnimatePresence>
            {step >= 2 && step < 4 && (
              <motion.div
                initial={{ top: '10%' }}
                animate={{ top: '85%' }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute left-6 right-6 h-0.5 bg-[#4F46E5] shadow-[0_0_16px_#4F46E5] z-20 pointer-events-none"
              />
            )}
          </AnimatePresence>

          {/* SINGLE FLOATING RESULT PANEL SLIDING IN FROM RIGHT (Stage 4) */}
          <AnimatePresence>
            {step >= 4 && (
              <motion.div
                initial={{ x: 60, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 60, opacity: 0 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="absolute right-6 bottom-6 z-30 w-72 p-5 rounded-2xl bg-[#FFFFFF]/95 backdrop-blur-md border border-[#EAEAEA] shadow-[0_20px_50px_rgba(0,0,0,0.3)] space-y-3 font-sans text-[#0F172A]"
              >
                <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-2">
                  <span className="text-xs font-mono font-bold text-[#4F46E5] uppercase tracking-wider">
                    INSPECTION RESULT
                  </span>
                  <span className="text-xs font-bold text-[#10B981] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                  </span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-base font-bold text-[#0F172A]">Missing Stone Detected</h4>
                  <p className="text-xs font-normal text-[#475569]">
                    Confidence: <span className="font-bold text-[#4F46E5]">{confidence}%</span>
                  </p>
                </div>

                <button
                  onClick={() => alert('Inspection Report Generated')}
                  className="w-full h-11 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>Generate Report</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* BOTTOM STATUS HUD BAR */}
        <div className="px-6 py-3 bg-[#0F172A]/90 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
          <span>AI VISION STREAM: ACTIVE</span>
          <span className="text-[#10B981] font-bold">READY FOR NEXT ITEM</span>
        </div>

      </div>

    </div>
  );
};

export default SoftwareVisualizer;
