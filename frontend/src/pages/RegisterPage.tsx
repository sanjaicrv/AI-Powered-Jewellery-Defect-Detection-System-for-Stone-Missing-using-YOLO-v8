import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Gem, Mail, Lock, User, Building, ArrowRight, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanPassword = password;
    const cleanConfirm = confirmPassword;

    if (!cleanName || !cleanEmail || !cleanPassword) {
      setError('Please fill in all required fields.');
      return;
    }

    if (cleanPassword !== cleanConfirm) {
      setError('Passwords do not match.');
      return;
    }

    if (cleanPassword.length < 10) {
      setError('Password must be at least 10 characters long.');
      return;
    }

    setIsLoading(true);
    try {
      await register(cleanName, cleanEmail, cleanPassword);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#FAFBFC] text-[#111827] font-sans antialiased flex flex-col justify-between">

      {/* Header */}
      <header className="w-full px-6 py-5 border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#111827] text-white flex items-center justify-center">
              <Gem className="w-4 h-4" />
            </div>
            <span className="text-base font-extrabold tracking-tight text-[#111827]">
              GemsGuard <span className="text-[#4F46E5]">AI</span>
            </span>
          </Link>

          <div className="text-xs text-[#6B7280]">
            <Link to="/get-started" className="font-bold text-[#4F46E5] hover:underline">
              Back to workspaces
            </Link>
          </div>
        </div>
      </header>

      {/* Main Split Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">

          {/* Left Side: Handcrafted Software Visualization */}
          <div className="lg:col-span-6 space-y-6 hidden lg:block pr-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#EEF2FF] border border-[#E0E7FF] text-xs font-mono font-bold text-[#4F46E5]">
              INSPECTOR REGISTRATION
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-[#111827] leading-tight">
              Enterprise Quality Control Platform.
            </h1>

            <p className="text-base text-[#6B7280] leading-relaxed max-w-md">
              Create your account to start automated defect inspection powered by YOLOv8 deep learning.
            </p>

            {/* Feature Callouts */}
            <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E5E7EB] shadow-xs space-y-4">
              <div className="flex items-center justify-between text-xs font-mono text-[#6B7280] border-b border-[#E5E7EB] pb-3">
                <span>INSPECTOR ACCESS</span>
              </div>

              <div className="space-y-2.5 text-xs text-[#6B7280]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                  <span>Inspect images, videos and live camera frames</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                  <span>Review your own inspection history and evidence</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                  <span>Download your inspection reports</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Clean Registration Card */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="w-full max-w-md bg-[#FFFFFF] rounded-2xl border border-[#E5E7EB] shadow-lg p-6 sm:p-8 space-y-6">

              <div>
                <h2 className="text-2xl font-extrabold text-[#111827] tracking-tight">
                  Create an inspector account
                </h2>
                <p className="text-xs text-[#6B7280] mt-1">
                  Already registered? <Link className="font-semibold text-indigo-700" to="/login/inspector">Inspector sign in</Link>
                  {' · '}<Link className="font-semibold text-indigo-700" to="/login/admin">Admin sign in</Link>
                </p>
              </div>

              {error && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">

                {/* Full Name */}
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reg-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alexander Vance"
                      className="w-full pl-10 pr-4 py-2.5 text-sm font-semibold bg-[#FAFBFC] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] transition-colors"
                      required
                    />
                  </div>
                </div>

                {/* Work Email */}
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                    Work Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reg-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alexander.vance@gemsguard.ai"
                      className="w-full pl-10 pr-4 py-2.5 text-sm font-semibold bg-[#FAFBFC] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] transition-colors"
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="reg-pass" className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reg-pass"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-10 pr-4 py-2.5 text-sm font-semibold bg-[#FAFBFC] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] transition-colors"
                      required
                    />
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label htmlFor="reg-confirm-pass" className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reg-confirm-pass"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-10 pr-4 py-2.5 text-sm font-semibold bg-[#FAFBFC] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] transition-colors"
                      required
                    />
                  </div>
                </div>

                {/* Submit Create Account Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Creating Account...</span>
                    </>
                  ) : (
                    <>
                      <span>Create Account</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

              </form>

            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-4 border-t border-[#E5E7EB] text-center text-xs text-[#6B7280]">
        © {new Date().getFullYear()} GemsGuard AI Inc. All rights reserved.
      </footer>

    </div>
  );
};

export default RegisterPage;
