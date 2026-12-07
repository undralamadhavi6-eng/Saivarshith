import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Lock, Mail, User, UserPlus } from 'lucide-react';
import { useHumanMap } from '../context/HumanMapContext';
import {
  normalizeEmailInput,
  validateEmailAddress,
  validateFullName,
  validateNewPassword,
} from '../lib/authValidation';
import { PasswordStrengthMeter } from '../components/auth/PasswordStrengthMeter';
import { SupabaseSetupNotice } from '../components/auth/SupabaseSetupNotice';

export const RegisterPage: React.FC = () => {
  const {
    authLoading,
    isAuthenticated,
    isEmailVerified,
    supabaseConfigured,
    signUpWithEmail,
  } = useHumanMap();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && isAuthenticated && isEmailVerified) {
      navigate('/account', { replace: true });
    }
  }, [authLoading, isAuthenticated, isEmailVerified, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);

    const nameErr = validateFullName(fullName);
    if (nameErr) {
      setErrorMsg(nameErr);
      return;
    }

    const emailErr = validateEmailAddress(email);
    if (emailErr) {
      setErrorMsg(emailErr);
      return;
    }

    const passErr = validateNewPassword(password);
    if (passErr) {
      setErrorMsg(passErr);
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    if (!termsAccepted) {
      setErrorMsg('Please accept the educational platform terms and privacy notice to continue.');
      return;
    }

    setSubmitting(true);
    const result = await signUpWithEmail({
      fullName: fullName.trim(),
      email: normalizeEmailInput(email),
      password,
    });
    setSubmitting(false);

    if (!result.ok) {
      setErrorMsg(result.error || 'Could not create your account.');
      return;
    }

    if (result.needsVerification) {
      navigate('/verify-email', {
        replace: true,
        state: {
          email: result.email || normalizeEmailInput(email),
          justRegistered: true,
        },
      });
      return;
    }

    navigate('/account', { replace: true });
  };

  return (
    <div className="px-4 py-10 lg:py-14 max-w-md mx-auto hm-animate-in">
      <div className="bv-glass rounded-[1.75rem] p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-mono uppercase tracking-wider text-[#FF1744] font-semibold">
            HUMAN MAP Account
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#07152F] dark:text-white">
            Create Your <span className="bv-title-gradient">Account</span>
          </h1>
          <p className="text-xs text-slate-600 dark:text-rose-100/80 leading-relaxed">
            Save organ bookmarks, track academy topics, and sync your anatomy study progress across devices.
          </p>
        </div>

        <SupabaseSetupNotice />

        {errorMsg && (
          <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs" noValidate>
          <label className="block space-y-1.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">Full Name</span>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Dr. Alex Morgan"
                className="hm-input pl-10 pr-3.5 py-2.5"
              />
            </div>
          </label>

          <label className="block space-y-1.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">Email Address</span>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="hm-input pl-10 pr-3.5 py-2.5"
              />
            </div>
          </label>

          <div className="space-y-1.5">
            <div className="space-y-1.5">
              <label htmlFor="register-password" className="block font-medium text-slate-700 dark:text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="hm-input pl-10 pr-12 py-2.5"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="w-10 h-10 flex items-center justify-center rounded-lg absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <PasswordStrengthMeter password={password} />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="register-confirm-password" className="block font-medium text-slate-700 dark:text-slate-300">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="register-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="hm-input pl-10 pr-12 py-2.5"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                className="w-10 h-10 flex items-center justify-center rounded-lg absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <label className="min-h-[38px] py-1 flex items-start gap-2.5 pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 dark:border-rose-900 accent-[#FF1744] text-[#FF1744] focus:ring-[#FF1744]"
            />
            <span className="text-xs text-slate-600 dark:text-rose-200/75 leading-relaxed">
              I agree to use HUMAN MAP for medical education and acknowledge the{' '}
              <Link to="/about" className="text-[#E50936] dark:text-[#FF85A1] hover:underline">
                platform terms &amp; educational disclaimer
              </Link>
              .
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting || !supabaseConfigured}
            className="bv-btn-primary w-full min-h-[46px] py-2.5 px-5 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Create Account</span>
              </>
            )}
          </button>
        </form>

        <div className="pt-2 border-t border-[#FF1744]/20 text-center text-xs text-slate-500 dark:text-rose-200/75">
          Already have an account?{' '}
          <Link to="/login" className="min-h-[36px] inline-flex items-center font-semibold text-[#E50936] dark:text-[#FF85A1] hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
