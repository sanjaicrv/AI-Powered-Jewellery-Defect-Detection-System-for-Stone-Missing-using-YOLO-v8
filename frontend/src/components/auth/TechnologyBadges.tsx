import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Code2, Server, Terminal, Eye, Box, Database, Palette } from 'lucide-react';

export interface TechBadgeItem {
  name: string;
  category: string;
  icon: React.ElementType;
  color: string;
}

export const TECH_STACK: TechBadgeItem[] = [
  { name: 'YOLOv8', category: 'Computer Vision', icon: Cpu, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' },
  { name: 'React', category: 'Frontend Framework', icon: Code2, color: 'text-blue-600 bg-blue-50 border-blue-200' },
  { name: 'Spring Boot', category: 'Enterprise Backend', icon: Server, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  { name: 'FastAPI', category: 'Python Inference API', icon: Terminal, color: 'text-teal-600 bg-teal-50 border-teal-200' },
  { name: 'OpenCV', category: 'Image Processing', icon: Eye, color: 'text-purple-600 bg-purple-50 border-purple-200' },
  { name: 'Docker', category: 'Containerization', icon: Box, color: 'text-sky-600 bg-sky-50 border-sky-200' },
  { name: 'MySQL', category: 'Database Storage', icon: Database, color: 'text-amber-600 bg-amber-50 border-amber-200' },
  { name: 'TailwindCSS', category: 'Modern Styling', icon: Palette, color: 'text-cyan-600 bg-cyan-50 border-cyan-200' },
];

export const TechnologyBadges: React.FC = () => {
  return (
    <div className="w-full my-6 font-sans">
      <div className="mb-3">
        <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
          Enterprise Technology Stack
        </h3>
        <p className="text-[11px] text-slate-500 font-medium mt-0.5">
          High-performance microservices architecture powered by industry standards.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TECH_STACK.map((tech, index) => {
          const IconComp = tech.icon;
          return (
            <motion.div
              key={tech.name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2, delay: index * 0.04 }}
              whileHover={{ scale: 1.05, y: -2 }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-extrabold shadow-2xs transition-all duration-200 cursor-default ${tech.color}`}
            >
              <IconComp className="w-3.5 h-3.5" />
              <span>{tech.name}</span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default TechnologyBadges;
