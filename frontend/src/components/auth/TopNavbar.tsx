import React from 'react';
import { Gem, FileText, Code2, HelpCircle, Mail, Activity } from 'lucide-react';

export const TopNavbar: React.FC = () => {
  return (
    <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-xl border-b border-slate-200/60 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Left: Brand Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-blue-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20 ring-2 ring-indigo-500/10">
            <Gem className="w-5 h-5 animate-pulse" />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-lg font-black text-slate-900 tracking-tight">
              GemsGuard <span className="text-indigo-600">AI</span>
            </span>

            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200/80 shadow-2xs">
              Enterprise Edition
            </span>
          </div>
        </div>

        {/* Right: Nav Links & System Status */}
        <div className="flex items-center gap-4 sm:gap-6">
          <nav className="hidden md:flex items-center gap-5 text-xs font-semibold text-slate-600">
            <a
              href="#docs"
              onClick={(e) => e.preventDefault()}
              className="flex items-center gap-1.5 hover:text-indigo-600 transition-colors duration-200"
            >
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>Documentation</span>
            </a>

            <a
              href="#api"
              onClick={(e) => e.preventDefault()}
              className="flex items-center gap-1.5 hover:text-indigo-600 transition-colors duration-200"
            >
              <Code2 className="w-3.5 h-3.5 text-slate-400" />
              <span>API</span>
            </a>

            <a
              href="#support"
              onClick={(e) => e.preventDefault()}
              className="flex items-center gap-1.5 hover:text-indigo-600 transition-colors duration-200"
            >
              <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
              <span>Support</span>
            </a>

            <a
              href="#contact"
              onClick={(e) => e.preventDefault()}
              className="flex items-center gap-1.5 hover:text-indigo-600 transition-colors duration-200"
            >
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span>Contact</span>
            </a>
          </nav>

          {/* System Status Green Pulse Indicator */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50/90 border border-emerald-200/80 text-xs font-bold text-emerald-700 shadow-2xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <Activity className="w-3.5 h-3.5 text-emerald-600 hidden sm:inline" />
            <span>Online</span>
          </div>
        </div>

      </div>
    </header>
  );
};

export default TopNavbar;
