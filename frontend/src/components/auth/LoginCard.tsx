import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import InputField from './InputField';
import GoogleSignInButton from './GoogleSignInButton';
import ForgotPasswordModal from './ForgotPasswordModal';
import SecurityPanel from './SecurityPanel';

export interface LoginCardProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onGoogleLogin: () => Promise<void>;
  isLoading?: boolean;
  error?: string | null;
}

export const LoginCard: React.FC<LoginCardProps> = ({
  onLogin,
  onGoogleLogin,
  isLoading = false,
  error = null,
}) => {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!email.trim()) {
      setFormError('Please enter your work email address.');
      return;
    }
    if (!password.trim()) {
      setFormError('Please enter your password.');
      return;
    }

    try {
      await onLogin(email,password);
    } catch (err: any) {
      setFormError(err?.message || 'Authentication failed. Please check credentials.');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto font-sans">
      
      {/* GLASSMORPHISM WHITE CARD CONTAINER */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full bg-white/90 backdrop-blur-2xl rounded-3xl border border-slate-200/90 shadow-2xl shadow-slate-300/40 p-6 sm:p-8"
      >

        {/* Top Badge */}
        <div className="flex justify-center mb-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-[11px] font-extrabold text-indigo-700 shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
            <span>Enterprise Authentication</span>
          </span>
        </div>

        {/* Card Header */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Welcome Back
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Sign in to continue to AI Jewellery Inspection Platform.
          </p>
        </div>

        {/* Error Alert Display */}
        {(formError || error) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-5 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
            <span>{formError || error}</span>
          </motion.div>
        )}

        {/* Form Controls */}
        <form onSubmit={handleSubmit} className="space-y-5">
          

          {/* Email Input */}
          <InputField
            id="login-email"
            label="Work Email Address"
            type="email"
            icon={Mail}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            required
          />

          {/* Password Input */}
          <InputField
            id="login-password"
            label="Password"
            isPassword
            icon={Lock}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            required
          />

          {/* Remember Me & Forgot Password Row */}
          <div className="flex items-center justify-between text-xs font-bold pt-1">
            <label className="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500/20 cursor-pointer accent-indigo-600"
              />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              onClick={() => setIsForgotModalOpen(true)}
              className="text-indigo-600 hover:text-indigo-700 transition-colors cursor-pointer"
            >
              Forgot password?
            </button>
          </div>

          {/* Large Gradient Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full relative group py-3.5 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-extrabold text-sm shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <span>Sign In to Platform</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>

          {/* Divider */}
          <div className="relative my-4 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200/80" />
            </div>
            <span className="relative bg-white px-3 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
              Or OAuth SSO
            </span>
          </div>

          {/* Google Workspace Login Button */}
          <GoogleSignInButton
            onClick={onGoogleLogin}
            isLoading={isLoading}
            disabled={isLoading}
          />

        </form>

        {/* Bottom Security Panel */}
        <SecurityPanel />

      </motion.div>

      {/* Forgot Password Dialog Modal */}
      <ForgotPasswordModal
        isOpen={isForgotModalOpen}
        onClose={() => setIsForgotModalOpen(false)}
      />

    </div>
  );
};

export default LoginCard;
