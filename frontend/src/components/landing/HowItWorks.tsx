import React from 'react';
import { motion } from 'framer-motion';
import { LogIn, Camera, AlertCircle, ArrowRight } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      step: '01',
      icon: <LogIn className="w-6 h-6 text-amber-400" />,
      title: 'Secure Authentication',
      description: 'Sign in with your enterprise credentials or Google OAuth account to access your designated inspection station.',
    },
    {
      step: '02',
      icon: <Camera className="w-6 h-6 text-amber-400" />,
      title: 'Position Jewellery',
      description: 'Place rings, necklaces, or earrings under your standard webcam or industrial macro lens. Stream starts automatically.',
    },
    {
      step: '03',
      icon: <AlertCircle className="w-6 h-6 text-amber-400" />,
      title: 'Instant Defect Bounding',
      description: 'YOLOv8 detects missing stones within milliseconds, drawing neon bounding boxes and recording telemetry to your audit log.',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 relative bg-slate-950/60 border-y border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <h2 className="text-xs font-mono font-bold text-amber-400 tracking-widest uppercase">
            AUTOMATED WORKFLOW
          </h2>
          <p className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
            How It Works in 3 Simple Steps
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.15 }}
              viewport={{ once: true }}
              className="glass-panel rounded-3xl p-8 border border-slate-800 relative space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                  {item.icon}
                </div>
                <span className="text-4xl font-black font-mono text-slate-800">{item.step}</span>
              </div>
              <h3 className="text-xl font-bold text-slate-100 pt-2">{item.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{item.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
