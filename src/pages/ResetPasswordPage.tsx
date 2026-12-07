import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
} from 'lucide-react';
import { useHumanMap } from '../context/HumanMapContext';
import { supabase } from '../lib/supabase';
import { mapSupabaseAuthError, validateNewPassword } from '../lib/authValidation';
import { PasswordStrengthMeter } from '../components/auth/PasswordStrengthMeter';
import { SupabaseSetupNotice } from '../components/auth/SupabaseSetupNotice';

export const ResetPasswordPage: React.FC = () => {
  const {
    supabaseConfigured,
    supabaseSession,
    supabaseAuthEvent,
    updateAccountPassword,
  } = useHumanMap();

  const [checkingLink, setCheckingLink] = useState(true);
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [updatedSuccess, setUpdatedSuccess] = useState(false);

  const handledRef = useRef(false);

  useEffect(() => {
    if (supabaseAuthEvent === 'PASSWORD_RECOVERY' || supabaseSession) {
      setRecoveryReady(true);
    }
  }, [supabaseAuthEvent, supabaseSession]);

  useEffect(() => {
    if (handledRef.current) return;
    handledRef.current = true;

    const searchParams = new URLSearchParams(window.location.search);
    const hashRaw = window.location.hash.startsWith('#')
      ? window.location.hash.slice(1)
      : window.location.hash;
    const hashParams = new URLSearchParams(hashRaw);

    const urlError =
      searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error');

    if (urlError) {
      setLinkError(mapSupabaseAuthError({ message: urlError }, 'recovery'));
      setCheckingLink(false);
      return;
    }

    const sb = supabase;
    if (!sb) {
      setCheckingLink(false);
      return;
    }

    const code = searchParams.get('code');
    const tokenHash = searchParams.get('token_hash');
    const type = searchParams.get('type');

    const verifyRecovery = async () => {
      try {
        if (code) {
          const { error } = await sb.auth.exchangeCodeForSession(code);
          if (error) {
            setLinkError(mapSupabaseAuthError(error, 'recovery'));
            return;
          }
        } else if (tokenHash && type === 'recovery') {
          const { error } = await sb.auth.verifyOtp({
            token_hash: tokenHash,
            type: 'recovery',
          });
          if (error) {
            setLinkError(mapSupabaseAuthError(error, 'recovery'));
            return;
          }
        }

        const { data, error } = await sb.auth.getSession();
        if (error || !data.session) {
          setLinkError(
            'This recovery link is missing, expired, or has already been used. Please request a new password reset email.',
          );
          return;
        }

        setRecoveryReady(true);
        window.history.replaceState({}, document.title, '/reset-password');
      } catch (err) {
        setLinkError(mapSupabaseAuthError(err, 'recovery'));
      } finally {
        setCheckingLink(false);
      }
    };

    void verifyRecovery();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);

    const passErr = validateNewPassword(newPassword);
    if (passErr) {
      setFormError(passErr);
      return;
    }

    if (newPassword !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const res = await updateAccountPassword(newPassword);
    setSubmitting(false);

    if (!res.ok) {
      setFormError(res.error || 'Could not update your password.');
      return;
    }

    setUpdatedSuccess(true);
  };

  return (
    <div className="px-4 py-10 lg:py-16 max-w-md mx-auto hm-animate-in">
      <div className="bv-glass rounded-[1.75rem] p-6 sm:p-8 space-y-6">
        {checkingLink ? (
          <div className="py-6 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#FF1744] mx-auto" />
            <h1 className="font-display text-xl font-bold text-[#07152F] dark:text-white">
              Validating Recovery Link...
            </h1>
            <p className="text-xs text-slate-600 dark:text-rose-100/80">
              Confirming your password reset authorization with Supabase.
            </p>
          </div>
        ) : updatedSuccess ? (
          <div className="text-center space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                Password Updated
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Your password has been securely updated. You can continue into your account dashboard or sign in with your new password.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/account"
                className="bv-btn-primary min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center"
              >
                Continue to Account
              </Link>
              <Link
                to="/login"
                className="bv-btn-secondary min-h-[44px] px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center"
              >
                Go to Sign In
              </Link>
            </div>
          </div>
        ) : !recoveryReady || linkError ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-[#07152F] dark:text-white">
                  Recovery Link Unavailable
                </h1>
                <p className="text-xs text-slate-600 dark:text-rose-100/80 mt-1 leading-relaxed">
                  {linkError || 'Open the password reset link from your email inbox to update your password.'}
                </p>
              </div>
            </div>
            <SupabaseSetupNotice />
            <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
              <Link
                to="/forgot-password"
                className="bv-btn-primary min-h-[44px] px-5 py-2.5 rounded-full font-semibold inline-flex items-center"
              >
                Request New Reset Link
              </Link>
              <Link
                to="/login"
                className="bv-btn-secondary min-h-[44px] px-4 py-2.5 rounded-full inline-flex items-center"
              >
                Back to Sign In
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bv-glass border border-[#FF1744]/35 text-[#FF1744] shrink-0">
                <KeyRound className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h1 className="font-display text-2xl font-bold text-[#07152F] dark:text-white">
                  Choose a New <span className="bv-title-gradient">Password</span>
                </h1>
                <p className="text-xs text-slate-600 dark:text-rose-100/80">
                  Enter a strong new password for your HUMAN MAP account.
                </p>
              </div>
            </div>

            {formError && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs" noValidate>
              <div className="space-y-1.5">
                <div className="space-y-1.5">
                  <label htmlFor="reset-new-password" className="block font-medium text-slate-700 dark:text-slate-300">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reset-new-password"
                      type={showNew ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className="hm-input pl-10 pr-12 py-2.5"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((v) => !v)}
                      className="w-10 h-10 flex items-center justify-center rounded-lg absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                      aria-label={showNew ? 'Hide new password' : 'Show new password'}
                    >
                      {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <PasswordStrengthMeter password={newPassword} />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reset-confirm-password" className="block font-medium text-slate-700 dark:text-slate-300">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reset-confirm-password"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    className="hm-input pl-10 pr-12 py-2.5"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="w-10 h-10 flex items-center justify-center rounded-lg absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={!supabaseConfigured || submitting}
                className="bv-btn-primary w-full min-h-[46px] py-2.5 px-5 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  <span>Update Password</span>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
