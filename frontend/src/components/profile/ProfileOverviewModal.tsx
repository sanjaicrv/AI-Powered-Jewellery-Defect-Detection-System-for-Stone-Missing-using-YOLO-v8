import React from 'react';
import { X, User, ShieldCheck, Building, Key, CheckCircle2, Lock, Award } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export interface ProfileOverviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileOverviewModal: React.FC<ProfileOverviewModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { user } = useAuth();

  if (!isOpen) return null;

  const userName = user?.name || 'Alexander Vance';
  const userEmail = user?.email || 'alexander.vance@gemsguard.ai';
  const userRole = user?.role || 'Inspector';

  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'AV';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs font-sans text-slate-900 animate-in fade-in duration-200">
      
      {/* Modal Dialog Container */}
      <div className="relative w-full max-w-lg bg-white rounded-2xl border border-slate-200/90 shadow-2xl overflow-hidden p-6 sm:p-7">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Profile Header */}
        <div className="flex items-center gap-4 pb-6 mb-6 border-b border-slate-100">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white font-black text-lg flex items-center justify-center shadow-lg shadow-indigo-500/25 ring-4 ring-indigo-500/10 flex-shrink-0">
            {initials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                {userName}
              </h3>
              <span className="px-2 py-0.5 text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200/60 rounded-full">
                {userRole}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {userEmail}
            </p>
            <p className="text-[11px] font-mono text-slate-400 mt-1">
              User ID: USR-2026-8891-QC
            </p>
          </div>
        </div>

        {/* Profile Content Sections Grid */}
        <div className="space-y-4">
          
          {/* Assigned Workspaces */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center gap-2 mb-2">
              <Building className="w-4 h-4 text-indigo-600" />
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Assigned Workspaces &amp; Lines
              </h4>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-600 font-medium pl-6 list-disc">
              <li>Plant #04 — Gem Cutting &amp; Optical Quality Inspection</li>
              <li>Station-A1 Macro Workbench (Camera Sensor #01)</li>
            </ul>
          </div>

          {/* Role Permissions */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Role Permissions &amp; Capabilities
              </h4>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-700">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Live Feed Telemetry</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Defect Flagging</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>PDF Report Export</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>YOLO Model Tuning</span>
              </div>
            </div>
          </div>

          {/* Security Credentials */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center gap-2 mb-2">
              <Key className="w-4 h-4 text-violet-600" />
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Security &amp; Session Verification
              </h4>
            </div>
            <div className="flex flex-wrap items-center justify-between text-xs text-slate-600 font-medium gap-2">
              <div className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                <span>256-Bit SSL Encrypted SSO</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                <Award className="w-3.5 h-3.5 text-amber-500" />
                <span>ISO 27001 Verified</span>
              </div>
            </div>
          </div>

        </div>

        {/* Actions Footer */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            Close Overview
          </button>
        </div>

      </div>
    </div>
  );
};

export default ProfileOverviewModal;
