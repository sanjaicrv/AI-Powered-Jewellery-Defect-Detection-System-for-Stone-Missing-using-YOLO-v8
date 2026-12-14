import React from 'react';
import { motion } from 'framer-motion';
import { UserRole } from '../../types/user';
import { ShieldCheck, UserCheck, Settings } from 'lucide-react';

export interface RoleSelectorProps {
  selectedRole: UserRole;
  onChange: (role: UserRole) => void;
  disabled?: boolean;
}

export const ROLES: { id: UserRole; label: string; icon: React.ElementType }[] = [
  { id: 'Inspector', label: 'Inspector', icon: UserCheck },
  { id: 'Admin', label: 'Admin', icon: Settings },
];

export const RoleSelector: React.FC<RoleSelectorProps> = ({
  selectedRole,
  onChange,
  disabled = false,
}) => {
  return (
    <div className="w-full font-sans">
      <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
        Select Authentication Role
      </label>

      <div className="relative flex items-center p-1 bg-slate-100/90 border border-slate-200/90 rounded-2xl shadow-inner select-none">
        {ROLES.map((role) => {
          const isSelected = selectedRole === role.id;
          const IconComp = role.icon;

          return (
            <button
              key={role.id}
              type="button"
              disabled={disabled}
              onClick={() => onChange(role.id)}
              className={`relative flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-extrabold transition-colors duration-200 cursor-pointer outline-none ${
                isSelected ? 'text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {/* Framer Motion Sliding Pill Background */}
              {isSelected && (
                <motion.div
                  layoutId="role-segmented-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                  className="absolute inset-0 bg-indigo-600 rounded-xl shadow-md shadow-indigo-500/25 z-0"
                />
              )}

              <span className="relative z-10 flex items-center gap-1.5">
                <IconComp className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                <span>{role.label}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default RoleSelector;
