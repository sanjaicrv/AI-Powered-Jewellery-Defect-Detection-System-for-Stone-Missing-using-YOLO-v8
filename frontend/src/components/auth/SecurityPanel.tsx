import React from 'react';
import { ShieldCheck, Lock, Key, FileCheck, CheckCircle2 } from 'lucide-react';

export const SecurityPanel: React.FC = () => {
  return (
    <div className="w-full bg-gradient-to-br from-emerald-50/90 via-slate-50 to-emerald-50/50 rounded-2xl border border-emerald-200/80 p-4 shadow-sm font-sans text-slate-900 mt-6">
      <div className="flex items-center gap-2.5 mb-2.5">
        <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
            Enterprise Security
          </h4>
          <p className="text-[11px] text-slate-500 font-medium">
            Bank-grade encryption &amp; audit enforcement
          </p>
        </div>
      </div>

      {/* Grid of Security Highlights */}
      <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-700 pt-1">
        <div className="flex items-center gap-1.5 bg-white/80 px-2.5 py-1.5 rounded-lg border border-emerald-100/80 shadow-2xs">
          <Key className="w-3.5 h-3.5 text-emerald-600" />
          <span>JWT Authentication</span>
        </div>

        <div className="flex items-center gap-1.5 bg-white/80 px-2.5 py-1.5 rounded-lg border border-emerald-100/80 shadow-2xs">
          <Lock className="w-3.5 h-3.5 text-emerald-600" />
          <span>HTTPS &amp; TLS 1.3</span>
        </div>

        <div className="flex items-center gap-1.5 bg-white/80 px-2.5 py-1.5 rounded-lg border border-emerald-100/80 shadow-2xs">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>256-bit Encryption</span>
        </div>

        <div className="flex items-center gap-1.5 bg-white/80 px-2.5 py-1.5 rounded-lg border border-emerald-100/80 shadow-2xs">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>Role-based Access</span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 mt-2.5 text-[11px] text-slate-500 font-medium pt-1 border-t border-emerald-100/60">
        <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
        <span>Full immutable audit logging enabled across all workspaces.</span>
      </div>
    </div>
  );
};

export default SecurityPanel;
