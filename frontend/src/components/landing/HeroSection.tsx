import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShieldCheck, Play, Sparkles, Cpu, Zap } from 'lucide-react';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';

export const HeroSection: React.FC = () => {
  return (
    <section className="relative pt-12 pb-24 md:pt-20 md:pb-32 overflow-hidden bg-radial-gradient">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/4 w-[350px] h-[350px] bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-4xl mx-auto space-y-6">
          {/* Top Pill Badge */}
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-widest shadow-lg shadow-amber-500/10"
          >
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>AI-Powered Real-Time Jewellery Inspection</span>
            <Badge variant="emerald" pulse size="sm">
              Live Engine
            </Badge>
          </motion.div>

          {/* Main Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-black text-slate-100 tracking-tight leading-[1.1]"
          >
            Detect Missing Stones in <br className="hidden sm:inline" />
            <span className="text-gradient-gold">Sub-Millimeter Precision</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-xl text-slate-400 font-normal leading-relaxed max-w-2xl mx-auto"
          >
            Simply open the platform, grant camera access, and place your jewellery in front of the lens. Our fine-tuned <strong className="text-slate-200 font-semibold">YOLOv8</strong> inference engine flags missing stones automatically in real time.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Link to="/dashboard">
              <Button
                variant="primary"
                size="lg"
                leftIcon={<Play className="w-5 h-5 fill-slate-950" />}
                className="w-full sm:w-auto text-base"
              >
                Launch Live Station
              </Button>
            </Link>
            <Link to="/login">
              <Button
                variant="secondary"
                size="lg"
                leftIcon={<ShieldCheck className="w-5 h-5 text-amber-400" />}
                className="w-full sm:w-auto text-base"
              >
                Enterprise Sign In
              </Button>
            </Link>
          </motion.div>

          {/* Stats Bar */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="pt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
          >
            <div className="glass-card p-4 rounded-2xl text-center">
              <p className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">99.82%</p>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">
                Accuracy Rate
              </p>
            </div>
            <div className="glass-card p-4 rounded-2xl text-center">
              <p className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono">&lt; 15ms</p>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">
                Inference Latency
              </p>
            </div>
            <div className="glass-card p-4 rounded-2xl text-center">
              <p className="text-2xl sm:text-3xl font-black text-blue-400 font-mono">YOLOv8</p>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">
                Model Engine
              </p>
            </div>
            <div className="glass-card p-4 rounded-2xl text-center">
              <p className="text-2xl sm:text-3xl font-black text-purple-400 font-mono">Zero</p>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">
                Manual Buttons
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
