import React from 'react';
import { motion } from 'framer-motion';
import { Search, ShieldAlert, ScanLine, Gem } from 'lucide-react';

export interface FeatureCardItem {
  id: string;
  title: string;
  description: string;
  colorTheme: 'blue' | 'emerald' | 'purple' | 'amber';
  icon: React.ElementType;
}

export const FEATURES: FeatureCardItem[] = [
  {
    id: 'missing-stone',
    title: 'Missing Stone Detection',
    description: 'Instant sub-millimeter cavity scanning to flag vacant diamond & gemstone mounts.',
    colorTheme: 'blue',
    icon: Search,
  },
  {
    id: 'broken-prong',
    title: 'Broken Prong Detection',
    description: 'High-precision micro-fracture analysis across all claw and bezel setting geometries.',
    colorTheme: 'emerald',
    icon: ShieldAlert,
  },
  {
    id: 'bent-prong',
    title: 'Bent Prong Detection',
    description: 'Optical claw alignment validation ensuring stones remain securely locked.',
    colorTheme: 'purple',
    icon: ScanLine,
  },
  {
    id: 'surface-defect',
    title: 'Surface Defect Detection',
    description: 'Automated macro-level scratch, pit, porosity, and polishing imperfection mapping.',
    colorTheme: 'amber',
    icon: Gem,
  },
];

export const FeatureSection: React.FC = () => {
  const getThemeStyles = (theme: FeatureCardItem['colorTheme']) => {
    switch (theme) {
      case 'blue':
        return {
          badgeBg: 'bg-blue-50 text-blue-600 border-blue-200',
          hoverBorder: 'hover:border-blue-400',
          glow: 'group-hover:shadow-blue-500/10',
          iconBg: 'bg-blue-600 text-white',
        };
      case 'emerald':
        return {
          badgeBg: 'bg-emerald-50 text-emerald-600 border-emerald-200',
          hoverBorder: 'hover:border-emerald-400',
          glow: 'group-hover:shadow-emerald-500/10',
          iconBg: 'bg-emerald-600 text-white',
        };
      case 'purple':
        return {
          badgeBg: 'bg-purple-50 text-purple-600 border-purple-200',
          hoverBorder: 'hover:border-purple-400',
          glow: 'group-hover:shadow-purple-500/10',
          iconBg: 'bg-purple-600 text-white',
        };
      case 'amber':
        return {
          badgeBg: 'bg-amber-50 text-amber-600 border-amber-200',
          hoverBorder: 'hover:border-amber-400',
          glow: 'group-hover:shadow-amber-500/10',
          iconBg: 'bg-amber-600 text-white',
        };
    }
  };

  return (
    <div className="w-full my-6 font-sans">
      <div className="mb-4">
        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
          Industrial AI Flaw Detection Engine
        </h3>
        <p className="text-xs text-slate-500 font-medium mt-0.5">
          Real-time deep learning computer vision tuned specifically for fine jewelry quality control.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {FEATURES.map((feature, idx) => {
          const styles = getThemeStyles(feature.colorTheme);
          const IconComponent = feature.icon;

          return (
            <motion.div
              key={feature.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.08 }}
              whileHover={{ y: -4, scale: 1.01 }}
              className={`group relative p-4 bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-md transition-all duration-300 ${styles.hoverBorder} ${styles.glow}`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl ${styles.iconBg} flex items-center justify-center shadow-md flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                  <IconComponent className="w-5 h-5" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-black text-slate-900 tracking-tight group-hover:text-indigo-600 transition-colors">
                      {feature.title}
                    </h4>
                    <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${styles.badgeBg}`}>
                      YOLOv8
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 font-medium leading-snug mt-1">
                    {feature.description}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default FeatureSection;
