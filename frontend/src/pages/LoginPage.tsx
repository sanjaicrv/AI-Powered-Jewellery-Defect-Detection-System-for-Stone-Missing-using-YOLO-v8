import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Gem, Mail, Lock, ArrowRight, Loader2, AlertCircle, Scan, ArrowRightCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const LoginPage: React.FC<{ entry?: 'inspector' | 'admin' }> = ({ entry }) => {
  const navigate = useNavigate();
  const requested = useLocation().state?.from?.pathname;
  const { login } = useAuth();
  const adminEntry = entry === 'admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = email.trim();
    const cleanPassword = password;

    if (!cleanEmail || !cleanPassword) {
      setErrorMessage('Please enter your email and password.');
      return;
    }

    setIsLoading(true);
    try {
      await login(cleanEmail, cleanPassword, adminEntry);
      const destination = ['/image', '/video', '/live'].includes(requested) ? requested : '/dashboard';
      navigate(destination, { replace: true });
    } catch (err: any) {
      setErrorMessage(err?.message || 'Authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#FAFBFC] text-[#111827] font-sans antialiased flex flex-col">

      {/* ── Top Navigation Bar ─────────────────────────────── */}
      <header className="w-full px-6 py-5 border-b border-[#EBEBF0] bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-[#111827] text-white flex items-center justify-center shadow-sm group-hover:bg-[#1E293B] transition-colors">
              <Gem className="w-4.5 h-4.5" size={18} />
            </div>
            <span className="text-base font-extrabold tracking-tight text-[#111827]">
              GemsGuard <span className="text-[#4F46E5]">AI</span>
            </span>
          </Link>

          <div className="text-sm font-medium text-[#6B7280]">
            <Link to="/get-started" className="font-semibold text-[#4F46E5] hover:text-[#4338CA] transition-colors">
              {entry ? 'Back to workspaces' : 'Get Started'}
            </Link>
          </div>
        </div>
      </header>

      {/* ── Main Split Layout ──────────────────────────────── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center w-full">

          {/* ═══════════════════════════════════════════════════════ */}
          {/* LEFT — 55%: Illustration, workflow, metrics             */}
          {/* ═══════════════════════════════════════════════════════ */}
          <div className="lg:col-span-7 space-y-8 hidden lg:block">

            {/* Headline */}
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EEF2FF] border border-[#E0E7FF] text-xs font-mono font-bold text-[#4F46E5]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5] animate-pulse" />
                YOLOv8 Defect Detection Platform
              </div>
              <h1 className="text-[48px] font-extrabold tracking-tight text-[#111827] leading-[1.1]">
                Industrial AI Vision <br />
                <span className="text-[#4F46E5]">for Jewellery Manufacturing</span>
              </h1>
              <p className="text-lg text-[#6B7280] leading-relaxed max-w-md font-normal">
                Inspect jewellery for missing stones using images, video or a live camera.
              </p>
            </div>

            {/* Blueprint-style Workflow Panel */}
            <div className="p-6 rounded-[24px] bg-[#FFFFFF] border border-[#EBEBF0] shadow-[0_4px_24px_rgba(15,23,42,0.06)] space-y-5">
              <div className="flex items-center justify-between text-xs font-mono text-[#6B7280] pb-4 border-b border-[#EBEBF0]">
                <span className="font-bold uppercase tracking-wider">{adminEntry ? 'Admin tools' : 'Inspection workflow'}</span>
              </div>

              {/* Workflow steps */}
              <div className="space-y-3">
                {(adminEntry ? [
                  { step: '01', label: 'Team history', sub: 'View inspections from all inspectors', color: '#4F46E5' },
                  { step: '02', label: 'Defect review', sub: 'Check evidence and verify results', color: '#4F46E5' },
                  { step: '03', label: 'Inspector accounts', sub: 'Create or deactivate accounts', color: '#F59E0B' },
                  { step: '04', label: 'System settings', sub: 'Adjust thresholds and view the audit log', color: '#10B981' },
                ] : [
                  { step: '01', label: 'Macro Image Capture', sub: 'Image, video or camera', color: '#4F46E5' },
                  { step: '02', label: 'YOLOv8 Feature Extraction', sub: 'CUDA GPU acceleration', color: '#4F46E5' },
                  { step: '03', label: 'Missing Stone Detection', sub: 'Bounding boxes and confidence', color: '#F59E0B' },
                  { step: '04', label: 'Inspection reports', sub: 'Download a PDF of your results', color: '#10B981' },
                ]).map(({ step, label, sub, color }) => (
                  <div key={step} className="flex items-center gap-4">
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-white text-[10px] font-mono font-black"
                      style={{ backgroundColor: color }}
                    >
                      {step}
                    </div>
                    <div>
                      <span className="text-sm font-bold text-[#111827] block">{label}</span>
                      <span className="text-xs text-[#6B7280]">{sub}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Three Metric Tiles */}
            <div className="grid grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#EBEBF0] shadow-[0_2px_8px_rgba(15,23,42,0.04)] text-center hover:shadow-[0_4px_16px_rgba(15,23,42,0.08)] hover:-translate-y-0.5 transition-all">
                <span className="text-3xl font-extrabold text-[#4F46E5] block">AI</span>
                <span className="text-xs font-medium text-[#6B7280] mt-1 block leading-tight">Stone detection</span>
              </div>
              <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#EBEBF0] shadow-[0_2px_8px_rgba(15,23,42,0.04)] text-center hover:shadow-[0_4px_16px_rgba(15,23,42,0.08)] hover:-translate-y-0.5 transition-all">
                <span className="text-3xl font-extrabold text-[#10B981] block">PDF</span>
                <span className="text-xs font-medium text-[#6B7280] mt-1 block leading-tight">Inspection reports</span>
              </div>
              <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#EBEBF0] shadow-[0_2px_8px_rgba(15,23,42,0.04)] text-center hover:shadow-[0_4px_16px_rgba(15,23,42,0.08)] hover:-translate-y-0.5 transition-all">
                <span className="text-3xl font-extrabold text-[#111827] block">Live</span>
                <span className="text-xs font-medium text-[#6B7280] mt-1 block leading-tight">Camera inspection</span>
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════ */}
          {/* RIGHT — 45%: Authentication Card                       */}
          {/* ═══════════════════════════════════════════════════════ */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[420px] bg-white border border-[#E5E7EB] rounded-[28px] shadow-[0_8px_32px_rgba(15,23,42,0.10)] p-8 sm:p-10 space-y-6">

              {/* Card Header */}
              <div>
                <h2 className="text-[30px] font-extrabold text-[#111827] tracking-tight leading-tight">
                  {adminEntry ? 'Admin sign in' : entry ? 'Inspector sign in' : 'Welcome back'}
                </h2>
                <p className="text-base text-[#6B7280] mt-2 font-normal">
                  {adminEntry ? 'Use your existing admin account to manage the team.'
                    : entry ? 'Sign in to start an inspection or view your results.'
                    : 'Sign in with your Inspector or Admin account.'}
                </p>
              </div>

              {/* Error Banner */}
              {errorMessage && (
                <div role="alert" className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">

                {/* Email Field */}
                <div>
                  <label htmlFor="login-email" className="block text-[14px] font-semibold text-[#374151] mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-5 h-5 text-[#9CA3AF] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full h-[54px] pl-12 pr-4 text-[16px] font-medium bg-[#F8FAFC] border border-[#E5E7EB] rounded-2xl outline-none focus:border-[#4F46E5] focus:ring-4 focus:ring-indigo-100 focus:bg-white transition-all text-[#111827] placeholder:text-[#9CA3AF] placeholder:font-normal"
                      required
                      autoComplete="email"
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <label htmlFor="login-pass" className="block text-[14px] font-semibold text-[#374151] mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-5 h-5 text-[#9CA3AF] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-pass"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full h-[54px] pl-12 pr-12 text-[16px] font-medium bg-[#F8FAFC] border border-[#E5E7EB] rounded-2xl outline-none focus:border-[#4F46E5] focus:ring-4 focus:ring-indigo-100 focus:bg-white transition-all text-[#111827] placeholder:text-[#9CA3AF] placeholder:font-normal"
                      required
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#6B7280] transition-colors"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="w-4.5 h-4.5" size={18} /> : <Eye className="w-4.5 h-4.5" size={18} />}
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-[54px] rounded-2xl bg-gradient-to-r from-[#4F46E5] to-[#2563EB] hover:from-[#4338CA] hover:to-[#1D4ED8] text-white text-[16px] font-semibold shadow-[0_4px_16px_rgba(79,70,229,0.3)] hover:shadow-[0_8px_24px_rgba(79,70,229,0.4)] hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

              </form>

              <div className="text-center text-sm">
                {adminEntry ? (
                  <Link className="font-semibold text-indigo-700 hover:underline" to="/login/inspector">Inspector sign in</Link>
                ) : (
                  <Link className="font-semibold text-indigo-700 hover:underline" to="/get-started">Need an account?</Link>
                )}
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer className="w-full py-5 border-t border-[#EBEBF0] text-center text-xs text-[#9CA3AF] font-medium">
        © {new Date().getFullYear()} GemsGuard AI Inc. All rights reserved. &nbsp;·&nbsp; Enterprise Edition
      </footer>

    </div>
  );
};

export default LoginPage;
