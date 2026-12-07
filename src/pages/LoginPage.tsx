import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, LogIn, Mail } from 'lucide-react';
import { useHumanMap } from '../context/HumanMapContext';
import { getRememberSession } from '../lib/supabase';
import { normalizeEmailInput, validateEmailAddress } from '../lib/authValidation';
import { SupabaseSetupNotice } from '../components/auth/SupabaseSetupNotice';

export const LoginPage: React.FC = () => {
  const {
    authLoading,
    isAuthenticated,
    isEmailVerified,
    supabaseConfigured,
    signInWithEmail,
    signInWithGoogle,
    authError,
    clearAuthError,
  } = useHumanMap();

  const navigate = useNavigate();
  const location = useLocation();
  const rawFrom = (location.state as { from?: unknown } | null)?.from;
  const redirectTarget =
    typeof rawFrom === 'string' &&
    rawFrom.startsWith('/') &&
    !rawFrom.startsWith('//') &&
    !rawFrom.startsWith('/\\')
      ? rawFrom
      : '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(() => getRememberSession());
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && isAuthenticated && isEmailVerified) {
      navigate(redirectTarget, { replace: true });
    }
  }, [authLoading, isAuthenticated, isEmailVerified, navigate, redirectTarget]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setNeedsVerificationEmail(null);
    clearAuthError();

    const emailErr = validateEmailAddress(email);
    if (emailErr) {
      setErrorMsg(emailErr);
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setSubmitting(true);
    const result = await signInWithEmail({
      email: normalizeEmailInput(email),
      password,
      remember,
    });
    setSubmitting(false);

    if (!result.ok) {
      setErrorMsg(result.error || 'Unable to sign in.');
      if (result.needsVerification) {
        setNeedsVerificationEmail(result.email || normalizeEmailInput(email));
      }
      return;
    }

    navigate(redirectTarget, { replace: true });
  };

  return (
    <div className="px-4 py-10 lg:py-16 max-w-md mx-auto hm-animate-in">
      <div className="bv-glass rounded-[1.75rem] p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-mono uppercase tracking-wider text-[#FF1744] font-semibold">
            HUMAN MAP Access
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#07152F] dark:text-white">
            Sign In to Your <span className="bv-title-gradient">Account</span>
          </h1>
          <p className="text-xs text-slate-600 dark:text-rose-100/80 leading-relaxed">
            Access your saved study progress, organ bookmarks, quiz records, and account profile.
          </p>
        </div>

        <SupabaseSetupNotice />

        {(errorMsg || authError) && (
          <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs text-rose-700 dark:text-rose-300 space-y-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg || authError}</span>
            </div>
            {needsVerificationEmail && (
              <div>
                <Link
                  to="/verify-email"
                  state={{ email: needsVerificationEmail }}
                  className="inline-flex items-center gap-1 font-semibold text-[#E50936] dark:text-[#FF85A1] hover:underline"
                >
                  <span>Verify or resend confirmation email</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs" noValidate>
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
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="login-password" className="font-medium text-slate-700 dark:text-slate-300">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-[11px] font-medium text-[#E50936] dark:text-[#FF85A1] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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

          <label className="min-h-[36px] py-1 flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 dark:border-rose-900 accent-[#FF1744] text-[#FF1744] focus:ring-[#FF1744]"
            />
            <span className="text-xs text-slate-600 dark:text-rose-200/75">
              Remember session on this device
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
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#FF1744]/20" />
          </div>
          <div className="relative flex justify-center text-[11px]">
            <span className="px-2.5 rounded-full bg-white dark:bg-[#14040c] text-slate-400">or</span>
          </div>
        </div>

        <button
          type="button"
          onClick={signInWithGoogle}
          className="bv-btn-secondary w-full min-h-[46px] py-2.5 px-5 rounded-full text-xs font-semibold"
        >
          Continue with Google
        </button>

        <div className="pt-2 border-t border-[#FF1744]/20 text-center text-xs text-slate-500 dark:text-rose-200/75">
          New to HUMAN MAP?{' '}
          <Link to="/register" className="min-h-[36px] inline-flex items-center font-semibold text-[#E50936] dark:text-[#FF85A1] hover:underline">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
};
