import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { EmailOtpType } from '@supabase/supabase-js';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  LogIn,
  Mail,
  MailCheck,
  RefreshCw,
} from 'lucide-react';
import { useHumanMap } from '../context/HumanMapContext';
import { clearPendingVerifyEmail, getPendingVerifyEmail, supabase } from '../lib/supabase';
import { mapSupabaseAuthError, normalizeEmailInput, validateEmailAddress } from '../lib/authValidation';
import { SupabaseSetupNotice } from '../components/auth/SupabaseSetupNotice';

export const VerifyEmailPage: React.FC = () => {
  const {
    supabaseConfigured,
    supabaseUser,
    isEmailVerified,
    resendVerificationEmail,
    refreshAuthSession,
    signOutUser,
  } = useHumanMap();
  const location = useLocation();
  const navigate = useNavigate();

  const stateEmail = (location.state as { email?: string; justRegistered?: boolean } | null)?.email || '';
  const justRegistered = Boolean((location.state as { justRegistered?: boolean } | null)?.justRegistered);
  const queryEmail = new URLSearchParams(location.search).get('email') || '';

  const [emailInput, setEmailInput] = useState(
    () => stateEmail || queryEmail || supabaseUser?.email || getPendingVerifyEmail() || '',
  );
  const [processingLink, setProcessingLink] = useState(false);
  const [verifiedSuccess, setVerifiedSuccess] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(justRegistered ? 60 : 0);
  const [notice, setNotice] = useState<string | null>(
    justRegistered
      ? 'Account created. Open the verification email we sent to activate your account.'
      : null,
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const callbackHandledRef = useRef(false);

  useEffect(() => {
    if (supabaseUser?.email && !emailInput) {
      setEmailInput(supabaseUser.email);
    }
  }, [supabaseUser, emailInput]);

  useEffect(() => {
    if (isEmailVerified && supabaseUser?.email_confirmed_at) {
      setVerifiedSuccess(true);
      clearPendingVerifyEmail();
    }
  }, [isEmailVerified, supabaseUser]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  useEffect(() => {
    if (callbackHandledRef.current) return;
    callbackHandledRef.current = true;

    const searchParams = new URLSearchParams(location.search);
    const hashRaw = location.hash.startsWith('#') ? location.hash.slice(1) : location.hash;
    const hashParams = new URLSearchParams(hashRaw);

    const urlError = searchParams.get('error_description') || hashParams.get('error_description') || searchParams.get('error') || hashParams.get('error');
    if (urlError) {
      setErrorMsg(mapSupabaseAuthError({ message: urlError }, 'verify'));
      return;
    }

    const code = searchParams.get('code');
    const tokenHash = searchParams.get('token_hash');
    const type = searchParams.get('type') as EmailOtpType | null;
    const hasHashToken = Boolean(hashParams.get('access_token'));

    const sb = supabase;
    if (!sb || (!code && !tokenHash && !hasHashToken)) {
      return;
    }

    const processVerificationCallback = async () => {
      setProcessingLink(true);
      setErrorMsg(null);
      try {
        if (code) {
          const { error } = await sb.auth.exchangeCodeForSession(code);
          if (error) {
            setErrorMsg(mapSupabaseAuthError(error, 'verify'));
            return;
          }
        } else if (tokenHash && type) {
          const { error } = await sb.auth.verifyOtp({ token_hash: tokenHash, type });
          if (error) {
            setErrorMsg(mapSupabaseAuthError(error, 'verify'));
            return;
          }
        }

        const refreshed = await refreshAuthSession();
        if (refreshed.verified) {
          setVerifiedSuccess(true);
          setNotice('Your email address has been verified successfully.');
          window.history.replaceState({}, document.title, '/verify-email');
        } else {
          setErrorMsg(
            refreshed.error || 'Verification link processed, but your email confirmation is still pending.',
          );
        }
      } catch (err) {
        setErrorMsg(mapSupabaseAuthError(err, 'verify'));
      } finally {
        setProcessingLink(false);
      }
    };

    void processVerificationCallback();
  }, [location.search, location.hash, refreshAuthSession]);

  const handleCheckStatus = async () => {
    if (checkingStatus) return;
    setCheckingStatus(true);
    setErrorMsg(null);
    setNotice(null);
    const res = await refreshAuthSession();
    setCheckingStatus(false);

    if (res.verified) {
      setVerifiedSuccess(true);
      setNotice('Your email address is verified and your account is ready.');
    } else {
      setNotice(null);
      setErrorMsg(
        res.error || 'Not verified yet. Open the confirmation link in your inbox, or sign in after clicking the email link.',
      );
    }
  };

  const handleResend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (resending || cooldown > 0) return;
    setErrorMsg(null);
    setNotice(null);

    const cleanEmail = normalizeEmailInput(emailInput);
    const emailErr = validateEmailAddress(cleanEmail);
    if (emailErr) {
      setErrorMsg(emailErr);
      return;
    }

    setResending(true);
    const res = await resendVerificationEmail(cleanEmail);
    setResending(false);

    if (!res.ok) {
      setErrorMsg(res.error || 'Unable to resend verification email.');
      return;
    }

    setCooldown(60);
    setNotice(`A fresh verification email has been sent to ${cleanEmail}.`);
  };

  const handleChangeEmail = async () => {
    clearPendingVerifyEmail();
    await signOutUser();
    navigate('/register');
  };

  return (
    <div className="px-4 py-10 lg:py-16 max-w-lg mx-auto hm-animate-in">
      <div className="bv-glass rounded-[1.75rem] p-6 sm:p-8 space-y-6">
        {processingLink ? (
          <div className="py-6 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#FF1744] mx-auto" />
            <h1 className="font-display text-xl font-bold text-[#07152F] dark:text-white">
              Verifying Your Email...
            </h1>
            <p className="text-xs text-slate-600 dark:text-rose-100/80">
              Validating your confirmation token with Supabase.
            </p>
          </div>
        ) : verifiedSuccess ? (
          <div className="space-y-5 text-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                Email Verified
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {notice || 'Your email address is confirmed. You now have full access to your HUMAN MAP account.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                to="/account"
                className="bv-btn-primary min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2"
              >
                <span>Open Account Dashboard</span>
              </Link>
              <Link
                to="/human-map"
                className="bv-btn-secondary min-h-[44px] px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center"
              >
                Explore 3D Atlas
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bv-glass border border-[#FF1744]/35 text-[#FF1744] shrink-0">
                <MailCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h1 className="font-display text-2xl font-bold text-[#07152F] dark:text-white">
                  Verify Your <span className="bv-title-gradient">Email Address</span>
                </h1>
                <p className="text-xs text-slate-600 dark:text-rose-100/80 leading-relaxed">
                  Check your inbox and click the confirmation link to activate your HUMAN MAP account. Be sure to inspect spam or junk folders if it does not appear within a minute.
                </p>
              </div>
            </div>

            <SupabaseSetupNotice />

            {notice && (
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleResend} className="space-y-3 text-xs">
              <label className="block space-y-1.5">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Registered Email Address
                </span>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="you@example.com"
                    className="hm-input pl-10 pr-3.5 py-2.5"
                  />
                </div>
              </label>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="submit"
                  disabled={!supabaseConfigured || resending || cooldown > 0}
                  className="bv-btn-primary min-h-[44px] px-5 py-2.5 rounded-full font-semibold inline-flex items-center gap-2 disabled:opacity-60"
                >
                  <MailCheck className="w-4 h-4" />
                  <span className="font-mono-tabular">
                    {resending
                      ? 'Sending...'
                      : cooldown > 0
                        ? `Resend in ${cooldown}s`
                        : 'Resend Verification Email'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleCheckStatus}
                  disabled={!supabaseConfigured || checkingStatus}
                  className="bv-btn-secondary min-h-[44px] px-4 py-2.5 rounded-full font-semibold inline-flex items-center gap-2 disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${checkingStatus ? 'animate-spin' : ''}`} />
                  <span>{checkingStatus ? 'Checking...' : 'Check Email Status'}</span>
                </button>
              </div>
            </form>

            <div className="pt-3 border-t border-slate-200 dark:border-[#FF1744]/20 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-rose-200/70">
              <button
                type="button"
                onClick={handleChangeEmail}
                className="min-h-[38px] inline-flex items-center hover:text-[#FF1744] transition-colors"
              >
                Use a different email address
              </button>
              <Link
                to="/login"
                className="min-h-[38px] inline-flex items-center gap-1 font-semibold text-[#E50936] dark:text-[#FF85A1] hover:underline"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Return to Sign In</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
