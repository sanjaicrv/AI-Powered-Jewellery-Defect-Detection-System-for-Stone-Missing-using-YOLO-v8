import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Target, Gauge, ShieldCheck } from 'lucide-react';

interface MetricItem {
  id: string;
  label: string;
  value: string;
  subtitle: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  badgeText?: string;
  badgeBg?: string;
  badgeColor?: string;
}

const metrics: MetricItem[] = [
  {
    id: 'latency',
    label: 'Inference Latency',
    value: '< 50ms',
    subtitle: 'Real-time Edge Analysis',
    icon: Zap,
    iconBg: 'bg-indigo-50 border border-indigo-100',
    iconColor: 'text-indigo-600',
    badgeText: 'Ultra Fast',
    badgeBg: 'bg-indigo-100/70',
    badgeColor: 'text-indigo-700',
  },
  {
    id: 'accuracy',
    label: 'Defect Precision',
    value: '99.8%',
    subtitle: 'mAP@50-95 Confidence',
    icon: Target,
    iconBg: 'bg-emerald-50 border border-emerald-100',
    iconColor: 'text-emerald-600',
    badgeText: 'High Precision',
    badgeBg: 'bg-emerald-100/70',
    badgeColor: 'text-emerald-700',
  },
  {
    id: 'framerate',
    label: 'Camera Stream',
    value: '60 FPS',
    subtitle: 'Macrography Telemetry',
    icon: Gauge,
    iconBg: 'bg-sky-50 border border-sky-100',
    iconColor: 'text-sky-600',
    badgeText: 'HD Stream',
    badgeBg: 'bg-sky-100/70',
    badgeColor: 'text-sky-700',
  },
  {
    id: 'uptime',
    label: 'System Uptime',
    value: '99.99%',
    subtitle: 'Enterprise SLA Guaranteed',
    icon: ShieldCheck,
    iconBg: 'bg-violet-50 border border-violet-100',
    iconColor: 'text-violet-600',
    badgeText: 'Active SLA',
    badgeBg: 'bg-violet-100/70',
    badgeColor: 'text-violet-700',
  },
];

export const StatsCards: React.FC = () => {
  return (
    <div className="w-full mb-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {metrics.map((metric, index) => {
          const IconComponent = metric.icon;
          return (
            <motion.div
              key={metric.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: index * 0.08, ease: 'easeOut' }}
              whileHover={{ y: -3, transition: { duration: 0.2 } }}
              className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group cursor-default"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className={`w-9 h-9 rounded-lg ${metric.iconBg} ${metric.iconColor} flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-200`}>
                  <IconComponent className="w-4.5 h-4.5" />
                </div>
                {metric.badgeText && (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${metric.badgeBg} ${metric.badgeColor} tracking-tight`}>
                    {metric.badgeText}
                  </span>
                )}
              </div>

              <div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none">
                  {metric.value}
                </div>
                <div className="text-xs font-semibold text-slate-700 mt-1.5 leading-tight">
                  {metric.label}
                </div>
                <div className="text-[11px] font-medium text-slate-400 mt-0.5 truncate">
                  {metric.subtitle}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default StatsCards;
