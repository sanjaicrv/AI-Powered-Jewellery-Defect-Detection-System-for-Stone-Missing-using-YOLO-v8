import React from 'react';
import { motion } from 'framer-motion';
import { Camera, Zap, Shield, History, Cpu, Database, Eye, CheckCircle2 } from 'lucide-react';
import { GlassCard } from '../common/GlassCard';

export const FeaturesGrid: React.FC = () => {
  const features = [
    {
      icon: <Eye className="w-6 h-6 text-amber-400" />,
      title: 'Sub-Millimeter Vision',
      description:
        'Custom YOLOv8 computer vision model trained to detect missing stones, damaged prongs, and surface micro-scratches instantly.',
    },
    {
      icon: <Camera className="w-6 h-6 text-amber-400" />,
      title: 'Zero-Click Auto Inspection',
      description:
        'Simply place the item in front of your webcam. No capture buttons or manual triggers required — detection runs continuously.',
    },
    {
      icon: <Zap className="w-6 h-6 text-amber-400" />,
      title: 'Real-Time HUD Overlays',
      description:
        'Zero-flicker HTML5 canvas overlay draws neon target bounding boxes, confidence metrics, and timestamp badges directly over the feed.',
    },
    {
      icon: <History className="w-6 h-6 text-amber-400" />,
      title: 'Audit Trail & Telemetry',
      description:
        'Comprehensive log of every inspection with class tags, confidence filters, search functionality, and CSV report export.',
    },
    {
      icon: <Cpu className="w-6 h-6 text-amber-400" />,
      title: 'FastAPI Microservice Ready',
      description:
        'Connects seamlessly to your local or cloud FastAPI endpoint hosting best.pt via clean JSON payload contracts.',
    },
    {
      icon: <Shield className="w-6 h-6 text-amber-400" />,
      title: 'Enterprise OAuth & JWT',
      description:
        'Role-based access controls with Google OAuth 2.0 integration and encrypted session management for manufacturing teams.',
    },
  ];

  return (
    <section id="features" className="py-20 relative bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <h2 className="text-xs font-mono font-bold text-amber-400 tracking-widest uppercase">
            WHY CHOOSE OUR PLATFORM
          </h2>
          <p className="text-3xl sm:text-5xl font-extrabold text-slate-100 tracking-tight">
            Engineered for High-Volume Luxury Quality Control
          </p>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Eliminate human inspection fatigue and prevent defective jewellery pieces from reaching clients.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              viewport={{ once: true }}
            >
              <GlassCard className="h-full flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-slate-100">{feature.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{feature.description}</p>
                </div>
                <div className="pt-6 flex items-center text-xs font-semibold text-amber-400 gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Enterprise Certified
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
