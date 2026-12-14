import React from 'react';
import { Link } from 'react-router-dom';
import { Gem, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : 'AV';

  return (
    <header className="sticky top-0 z-50 w-full h-[76px] bg-[#FFFFFF]/85 backdrop-blur-md border-b border-[#EAEAEA] transition-all duration-200 flex items-center">
      <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        
        {/* Left: Logo (Height 36px) & Brand Name (18px Weight 700) */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-[#0F172A] text-white flex items-center justify-center shadow-2xs group-hover:bg-[#4F46E5] transition-colors duration-200">
            <Gem className="w-4 h-4" />
          </div>
          <span className="text-[18px] font-bold tracking-tight text-[#0F172A]">
            GemsGuard <span className="text-[#4F46E5]">AI</span>
          </span>
        </Link>

        {/* Center: Exactly Four Navigation Items */}
        <nav className="hidden md:flex items-center gap-8 text-base font-medium text-[#475569]">
          <a href="#product" className="hover:text-[#0F172A] transition-colors">
            Product
          </a>
          <a href="#technology" className="hover:text-[#0F172A] transition-colors">
            Technology
          </a>
          <a href="#resources" className="hover:text-[#0F172A] transition-colors">
            Resources
          </a>
          <a href="#contact" className="hover:text-[#0F172A] transition-colors">
            Contact
          </a>
        </nav>

        {/* Right Side: Auth Action Buttons */}
        <div className="flex items-center gap-4">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              <Link
                to="/profile"
                className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-[#FFFFFF] border border-[#EAEAEA] hover:border-slate-300 text-sm font-semibold text-[#0F172A] transition-colors shadow-2xs"
              >
                <div className="w-6 h-6 rounded-full bg-[#0F172A] text-white text-[10px] font-extrabold flex items-center justify-center">
                  {initials}
                </div>
                <span>Hello, {user.name}</span>
              </Link>

              <Link
                to="/dashboard"
                className="text-base font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA] px-5 py-2.5 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="text-base font-medium text-[#0F172A] hover:text-[#4F46E5] transition-colors px-3 py-2"
              >
                Sign In
              </Link>

              <Link
                to="/register"
                className="text-base font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA] active:bg-[#3730A3] px-5 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Register
              </Link>
            </>
          )}
        </div>

      </div>
    </header>
  );
};

export default Navbar;
