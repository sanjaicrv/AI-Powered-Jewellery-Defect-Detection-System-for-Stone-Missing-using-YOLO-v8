import React from 'react';
import { Shield, Lock, Award, CheckCircle2 } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-white/70 backdrop-blur-md border-t border-slate-200/60 py-4 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs font-semibold text-slate-500">
        
        {/* Compliance Badges */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100/80 border border-slate-200/60 text-slate-700">
            <Award className="w-3.5 h-3.5 text-amber-500" />
            <span>ISO 9001 Certified</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100/80 border border-slate-200/60 text-slate-700">
            <Shield className="w-3.5 h-3.5 text-indigo-500" />
            <span>SOC2 Type II Compliant</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100/80 border border-slate-200/60 text-slate-700">
            <Lock className="w-3.5 h-3.5 text-emerald-500" />
            <span>TLS 1.3 Encrypted</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100/80 border border-slate-200/60 text-slate-700">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />
            <span>GDPR Ready</span>
          </div>
        </div>

        {/* Legal & Version Links */}
        <div className="flex items-center gap-4 text-slate-500 font-medium">
          <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-indigo-600 transition-colors">
            Privacy Policy
          </a>
          <span>•</span>
          <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-indigo-600 transition-colors">
            Terms of Service
          </a>
          <span>•</span>
          <span className="font-mono text-[11px] font-extrabold text-slate-600 px-2 py-0.5 bg-slate-100 rounded-md">
            v2.0 Enterprise
          </span>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
