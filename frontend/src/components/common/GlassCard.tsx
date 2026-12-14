import React from 'react';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
  hoverEffect?: boolean;
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className,
  glow = false,
  hoverEffect = true,
  onClick,
}) => {
  return (
    <motion.div
      onClick={onClick}
      whileHover={hoverEffect ? { y: -3, transition: { duration: 0.2 } } : undefined}
      className={clsx(
        'rounded-2xl p-6 transition-all duration-300 relative overflow-hidden',
        glow ? 'glass-panel-glow' : 'glass-panel',
        hoverEffect && 'hover:border-slate-600/60 hover:shadow-2xl hover:shadow-amber-500/5',
        onClick && 'cursor-pointer',
        className
      )}
    >
      {/* Decorative top ambient edge light */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent pointer-events-none" />
      {children}
    </motion.div>
  );
};
