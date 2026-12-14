import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, Camera, LogOut, User, Menu, X, Sparkles, Sliders } from 'lucide-react';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { useAuth } from '../../context/AuthContext';
import { useDetection } from '../../context/DetectionContext';

interface NavbarProps {
  onOpenSettings?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSettings }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { metrics } = useDetection();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isDashboard = location.pathname === '/dashboard';

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-slate-950/70 border-b border-slate-800/80 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-600 to-amber-800 p-[1px] shadow-lg shadow-amber-500/20 group-hover:shadow-amber-500/35 transition-all">
            <div className="w-full h-full bg-slate-950 rounded-[15px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black tracking-wider text-slate-100 font-sans">
                AURA<span className="text-amber-400">.AI</span>
              </span>
              <Badge variant="amber" size="sm" className="hidden sm:inline-flex">
                YOLOv8
              </Badge>
            </div>
            <p className="text-[10px] text-slate-400 tracking-widest font-mono uppercase">
              Jewellery Inspection Engine
            </p>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <Link
            to="/"
            className={`hover:text-amber-400 transition-colors ${
              location.pathname === '/' ? 'text-amber-400 font-semibold' : ''
            }`}
          >
            Overview
          </Link>
          <a href="#features" className="hover:text-amber-400 transition-colors">
            AI Technology
          </a>
          <a href="#how-it-works" className="hover:text-amber-400 transition-colors">
            Inspection Flow
          </a>
          {isAuthenticated && (
            <Link
              to="/dashboard"
              className={`hover:text-amber-400 transition-colors flex items-center gap-1.5 ${
                isDashboard ? 'text-amber-400 font-semibold' : ''
              }`}
            >
              <Camera className="w-4 h-4" />
              Live Workstation
            </Link>
          )}
        </nav>

        {/* Right CTAs / User Session */}
        <div className="hidden md:flex items-center gap-4">
          {isDashboard && onOpenSettings && (
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenSettings}
              leftIcon={<Sliders className="w-4 h-4 text-amber-400" />}
            >
              Settings
            </Button>
          )}

          {isAuthenticated ? (
            <div className="flex items-center gap-3 pl-2 border-l border-slate-800">
              <div className="flex items-center gap-2.5 bg-slate-900/90 border border-slate-800 py-1.5 px-3 rounded-xl">
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-7 h-7 rounded-lg object-cover border border-amber-500/30"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">
                    {user?.name?.[0] || 'U'}
                  </div>
                )}
                <div className="text-left hidden lg:block">
                  <p className="text-xs font-semibold text-slate-200 leading-none">
                    {user?.name}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate max-w-[120px]">
                    {user?.companyName}
                  </p>
                </div>
              </div>

              {!isDashboard && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/dashboard')}
                  leftIcon={<Camera className="w-4 h-4" />}
                >
                  Dashboard
                </Button>
              )}

              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="primary" size="sm" rightIcon={<ShieldCheck className="w-4 h-4" />}>
                  Launch Station
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-xl text-slate-300 hover:bg-slate-800/60"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-950/95 border-b border-slate-800 px-4 pt-3 pb-6 space-y-3">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-slate-200 font-medium hover:text-amber-400"
          >
            Overview
          </Link>
          <a
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-slate-200 font-medium hover:text-amber-400"
          >
            AI Technology
          </a>
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-amber-400 font-medium"
              >
                Live Workstation
              </Link>
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                  navigate('/');
                }}
                className="w-full text-left py-2 text-red-400 font-medium"
              >
                Sign Out
              </button>
            </>
          ) : (
            <div className="pt-2 flex flex-col gap-2">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full">
                  Sign In
                </Button>
              </Link>
              <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="primary" className="w-full">
                  Launch Station
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
