import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, User, Settings, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { ProfileOverviewModal } from '../profile/ProfileOverviewModal';

export const ProfileMenu: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const userName = user?.name || 'Alexander Vance';
  const userEmail = user?.email || 'alexander.vance@gemsguard.ai';
  const userRole = user?.role || 'Inspector';

  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'AV';

  // Click-outside detection to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    setIsOpen(false);
    logout();
    navigate('/login');
  };

  const handleOpenOverview = () => {
    setIsOpen(false);
    setIsOverviewOpen(true);
  };

  const handleNavigateSettings = () => {
    setIsOpen(false);
    navigate('/settings');
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      
      {/* Header Profile Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-slate-100/80 transition-colors duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20 select-none group"
      >
        {/* Avatar Badge */}
        <div className="w-9 h-9 rounded-full bg-indigo-600 text-white font-black text-xs flex items-center justify-center shadow-md shadow-indigo-500/20 ring-2 ring-indigo-500/10 group-hover:scale-105 transition-transform duration-200">
          {initials}
        </div>

        {/* User Details */}
        <div className="hidden sm:flex flex-col text-left">
          <span className="text-xs font-bold text-slate-900 leading-tight">
            {userName}
          </span>
          <span className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider mt-0.5">
            {userRole}
          </span>
        </div>

        {/* Chevron Icon */}
        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-indigo-600' : 'group-hover:text-slate-600'
          }`}
        />
      </button>

      {/* Floating Profile Card Popup */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-slate-200/90 shadow-xl z-50 overflow-hidden font-sans text-slate-900 animate-in fade-in zoom-in-95 duration-150">
          
          {/* User Profile Card Header */}
          <div className="p-4 bg-slate-50/80 border-b border-slate-100 flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-black text-xs flex items-center justify-center shadow-md shadow-indigo-500/20 flex-shrink-0">
              {initials}
            </div>

            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-extrabold text-slate-900 truncate leading-tight">
                {userName}
              </h4>
              <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                {userEmail}
              </p>
              
              <div className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200/60 text-[10px] font-bold text-indigo-700">
                <ShieldCheck className="w-3 h-3 text-indigo-600" />
                <span>{userRole} Role</span>
              </div>
            </div>
          </div>

          {/* Profile Action Links Only */}
          <div className="p-1.5 space-y-0.5">
            <button
              type="button"
              onClick={handleOpenOverview}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100/80 transition-colors duration-150 cursor-pointer"
            >
              <User className="w-4 h-4 text-slate-400" />
              <span>Profile Overview</span>
            </button>

            <button
              type="button"
              onClick={handleNavigateSettings}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100/80 transition-colors duration-150 cursor-pointer"
            >
              <Settings className="w-4 h-4 text-slate-400" />
              <span>Account Settings</span>
            </button>

            <div className="my-1 border-t border-slate-100" />

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors duration-150 cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-rose-500" />
              <span>Logout</span>
            </button>
          </div>

        </div>
      )}

      {/* Standalone Profile Overview Modal */}
      <ProfileOverviewModal
        isOpen={isOverviewOpen}
        onClose={() => setIsOverviewOpen(false)}
      />
    </div>
  );
};

export default ProfileMenu;
